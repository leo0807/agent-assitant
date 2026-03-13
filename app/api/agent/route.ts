import OpenAI from "openai";
import { TOOLS, ToolResult, executeTool } from "@/lib/tools";
import { AGENT_SYSTEM_PROMPT } from "@/lib/prompts";

export interface ToolCall {
    id: string;
    function: {
        name: string;
        arguments: string;
    }
}

const openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
});

// SSE 辅助函数，把数据推送给前端
function sendEvent(controller: ReadableStreamDefaultController, data: object) {
    const encoder = new TextEncoder();
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
}

export async function POST(req: Request) {
    const { task } = await req.json();

    if (!task.trim()) {
        return Response.json({ error: 'Task is required' }, { status: 400 });
    }

    // 用 ReadableStream 实现 SSE，让前端实时收到每一步的状态
    const stream = new ReadableStream({
        async start(controller) {
            try {
                const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
                    { role: 'system', content: AGENT_SYSTEM_PROMPT },
                    { role: 'user', content: task },
                ];

                // Agent 循环： 最多执行 10 轮， 防止无限循环
                for (let iteration = 0; iteration < 10; iteration++) {
                    // 通知前端 Agent 正在思考
                    sendEvent(controller, { type: 'thinking', iteration });

                    const response = await openai.chat.completions.create({
                        model: 'anthropic/claude-haiku-4-5',
                        max_tokens: 1000,
                        tools: TOOLS,
                        // auto = LLM 自己决定是否调用工具
                        tool_choice: 'auto',
                        messages,
                    });

                    const message = response.choices[0].message;
                    // 把 LLM 的回复加入对话历史，保持上下文连贯
                    messages.push(message);
                    // 如果 LLM 没有调用工具，说明任务完成，返回最终答案
                    if (!message.tool_calls || message.tool_calls.length === 0) {
                        sendEvent(controller, {
                            type: 'final',
                            content: message.content,
                        });
                        break;
                    }
                    // 执行每一个工具调用
                    for (const toolCall of message.tool_calls) {
                        const tc = toolCall as ToolCall;
                        const toolName = tc.function.name;
                        const args = JSON.parse(tc.function.arguments) as Record<string, string>;
                        // 通知前端 Agent 正在执行工具
                        sendEvent(controller, {
                            type: 'tool_call',
                            tool: toolName,
                            input: args,
                        });

                        // 执行工具
                        const result = await executeTool(toolName, args, openai);

                        // 通知前端工具执行结果
                        sendEvent(controller, {
                            type: 'tool_start',
                            toolCallId: tc.id,
                            tool: toolName,
                            input: args,
                        });

                        let output = '';
                        let status: ToolResult['status'] = 'success';

                        try {
                            // 实际执行工具
                            output = await executeTool(toolName, args, openai);
                        } catch (error) {
                            status = 'error';
                            output = error instanceof Error ? error.message : 'Tool execution failed';
                        }
                        // 通知前端工具执行完成
                        sendEvent(controller, {
                            type: 'tool_end',
                            toolCallId: tc.id,
                            tool: toolName,
                            output,
                            status,
                        });
                        // 把工具结果加回对话历史，让 LLM 下一步知道
                        messages.push({
                            role: 'tool',
                            tool_call_id: tc.id,
                            content: output,
                        });
                    }
                }
            } catch (error) {
                sendEvent(controller, {
                    type: 'error',
                    message: error instanceof Error ? error.message : 'Agent Failed',
                });
            } finally {
                // 关闭 SSE 流
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}