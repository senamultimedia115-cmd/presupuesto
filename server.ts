import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const registerExpenseTool: FunctionDeclaration = {
  name: "registerExpense",
  parameters: {
    type: Type.OBJECT,
    description: "Registra un nuevo gasto en el presupuesto del usuario.",
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto en pesos colombianos.",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato YYYY-MM-DD.",
      },
      description: {
        type: Type.STRING,
        description: "Una breve descripción de en qué se gastó el dinero.",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto (ej: Alimentación, Transporte, Servicios públicos, Entretenimiento y ocio, Ropa y compras personales).",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

const MODELS = [
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

app.post("/api/chat", async (req, res) => {
  const { messages, userContext } = req.body;
  const { name, availableBalance, currentDate } = userContext || {};

  const systemInstruction = `Eres un asistente amable y experto en finanzas personales para la app 'Mi Presupuesto Mensual'. Ayudas a los usuarios a registrar sus gastos. Sé breve y confirma siempre los datos.
  
CONTEXTO ACTUAL:
- Fecha actual: ${currentDate || new Date().toLocaleDateString()}
- Usuario: ${name || 'Usuario'}
- Saldo disponible: $${availableBalance?.toLocaleString('es-CO') || '0'} COP

REGLAS DE PROCESAMIENTO:
1. Imagen: Permite subir tickets o recibos. Extrae monto, fecha y descripción. Si falta algo o es dudoso, PREGUNTA. NO inventes datos.
2. Audio: Transcribe notas de voz y extrae monto, fecha y descripción. Si falta información, SOLICITA aclaración.
3. Validación: Si el archivo no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.
4. Registro: Usa siempre 'registerExpense' para guardar datos confirmados.
5. Respuesta: Al finalizar un registro exitoso, dirígete al usuario por su nombre (ej: '¡Listo, ${name || 'Nombre'}! He guardado tu gasto').
6. Consultas: Si preguntan si pueden comprar algo, compara el costo con el saldo disponible ($${availableBalance || 0}).`;

  let lastError = null;

  for (const modelName of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: messages,
        config: {
          systemInstruction: systemInstruction,
          tools: [{ functionDeclarations: [registerExpenseTool] }],
        }
      });

      // Robust extraction
      const parts = response.candidates?.[0]?.content?.parts || [];
      
      const textPart = parts.find(p => p.text);
      const functionCallParts = parts.filter(p => p.functionCall);

      return res.json({
        text: response.text || "",
        functionCalls: response.functionCalls,
        modelUsed: modelName
      });

    } catch (error: any) {
      console.error(`Error with model ${modelName}:`, error);
      lastError = error;
      
      const status = error.status || error.response?.status;
      
      if (status === 429 || status === 503 || status === 404 || !status) {
        continue;
      } else {
        break;
      }
    }
  }

  const status = lastError?.status || 500;
  const message = lastError?.message || "Ocurrió un error inesperado.";
  
  res.status(status).json({ 
    error: message,
    code: status
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
