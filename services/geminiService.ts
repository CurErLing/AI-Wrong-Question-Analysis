
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, PracticeProblem, Difficulty, ErrorType, KnowledgePoint } from "../types";

// Always use process.env.API_KEY directly when initializing the GoogleGenAI client instance
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// 辅助函数：从 AI 的响应中提取纯 JSON 字符串（过滤掉 ```json ... ``` 标签）
const cleanJsonResponse = (text: string): string => {
  return text.replace(/```json\n?|```/g, '').trim();
};

export const analyzeMistakeImage = async (base64Image: string, studentName: string = '学生', knowledgePoints: KnowledgePoint[] = []): Promise<AnalysisResult> => {
  const ai = getAIClient();
  
  // 构建知识点文本摘要
  const knowledgeSummary = knowledgePoints.map(kp => `[${kp.tag}] ${kp.title}: ${kp.description}`).join('; ');
  const contextPrompt = knowledgeSummary 
    ? `注意：当前教学体系包含以下重点知识模块：${knowledgeSummary}。请务必结合附件中的参考资料（如有）和上述知识点进行分析。` 
    : '';

  // 构建请求内容 Parts
  const parts: any[] = [
    {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    },
    {
      text: `请分析这张属于学生 [${studentName}] 的错题照片。${contextPrompt}
      
      任务：
      1. 提取题目内容、学生写的错误答案、以及标准正确答案。
      2. 诊断错误核心类型（必须从以下选择：知识性错误、思维性错误、计算错误 或 审题/理解错误）。
      3. 详细解释错误原因。如果错误涉及参考资料中的知识点，请明确引用。
      4. 列出该题涉及的薄弱知识点。
      5. 为老师提供具体的后续教学建议（以“建议加强...”开头）。`,
    },
  ];

  // 将知识库中的附件也作为上下文发送给 AI
  // 注意：Gemini 1.5/Pro 支持多种 mimeType (application/pdf, text/plain, image/*)
  knowledgePoints.forEach(kp => {
    if (kp.attachments && kp.attachments.length > 0) {
      kp.attachments.forEach(att => {
        // 简单过滤支持的类型，防止发送不支持的格式导致 API 报错
        if (att.mimeType === 'application/pdf' || att.mimeType.startsWith('image/') || att.mimeType === 'text/plain') {
          parts.push({
            inlineData: {
              mimeType: att.mimeType,
              data: att.data
            }
          });
          parts.push({
             text: `以上附件属于知识点: ${kp.title}`
          });
        }
      });
    }
  });

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // 确保使用支持多模态输入的模型
    contents: {
      parts: parts,
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questionContent: { type: Type.STRING },
          studentAnswer: { type: Type.STRING },
          correctAnswer: { type: Type.STRING },
          errorType: { 
            type: Type.STRING, 
            description: "必须是以下之一：知识性错误、思维性错误、计算错误、审题/理解错误" 
          },
          errorReason: { type: Type.STRING },
          weakKnowledgePoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          suggestedFocus: { type: Type.STRING }
        },
        required: ["questionContent", "studentAnswer", "correctAnswer", "errorType", "errorReason", "weakKnowledgePoints", "suggestedFocus"]
      },
    },
  });

  // Direct access to .text property from GenerateContentResponse
  const text = response.text;
  if (!text) throw new Error("AI 返回内容为空");
  
  try {
    const cleaned = cleanJsonResponse(text);
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("解析分析结果失败:", text);
    throw new Error("解析错题分析结果失败，请稍后重试。");
  }
};

export const generatePracticeProblems = async (analysis: AnalysisResult): Promise<PracticeProblem[]> => {
  const ai = getAIClient();
  const prompt = `基于以下错题分析，生成3道针对性的练习题（包含难度梯度：基础巩固、进阶提升、综合挑战）：
  原题：${analysis.questionContent}
  薄弱知识点：${analysis.weakKnowledgePoints.join(', ')}
  学生错误原因：${analysis.errorReason}
  
  要求：
  - 基础巩固：与原题知识点一致，但题干更直接。
  - 进阶提升：变换情境或增加一个逻辑步骤。
  - 综合挑战：结合其他相关知识点或提高计算/推理复杂度。`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            difficulty: { type: Type.STRING, description: "必须是：基础巩固、进阶提升 或 综合挑战" },
            content: { type: Type.STRING },
            hint: { type: Type.STRING },
            solution: { type: Type.STRING }
          },
          required: ["id", "title", "difficulty", "content", "hint", "solution"]
        }
      },
    },
  });

  // Direct access to .text property from GenerateContentResponse
  const text = response.text;
  if (!text) throw new Error("AI 返回内容为空");

  try {
    const cleaned = cleanJsonResponse(text);
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("解析练习题失败:", text);
    throw new Error("生成练习题解析失败，请重试。");
  }
};
