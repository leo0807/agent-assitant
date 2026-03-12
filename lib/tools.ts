import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
});

// Define the type of tools 
export interface ToolResult {
    tool: string;
    input: Record<string, string>;
    output: string;
    status: 'running' | 'success' | 'error';
}

// Define the tools that the agent can use
export const TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
    {
        type: 'function',
        function: {
            name: 'web_search',
            description: 'Search the web for current information on a topic',
            parameters: {
                type: 'object',
                properties: {
                    query: {
                        type: 'string',
                        description: 'The search query',
                    },
                },
                required: ['query'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'calculate',
            description: 'Perform mathematical calculations',
            parameters: {
                type: 'object',
                properties: {
                    expression: {
                        type: 'string',
                        description: 'The mathematical expression to evaluate e.g. "2 + 2", "15% of 200"',
                    },
                },
                required: ['expression'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'summarize_text',
            description: 'Summarize long text into key bullet points',
            parameters: {
                type: 'object',
                properties: {
                    text: {
                        type: 'string',
                        description: 'The text to summarize',
                    },
                    max_points: {
                        type: 'integer',
                        description: 'The maximum number of bullet points (default: 5)',
                    },
                },
                required: ['text'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'generate_outline',
            description: 'Create structured outlines for a given topic or task',
            parameters: {
                type: 'object',
                properties: {
                    topic: {
                        type: 'string',
                        description: 'The topic to create an outline for',
                    },
                    depth: {
                        type: 'string',
                        description: 'How detailed the outline should be "brief", "detailed"',
                    },
                },
                required: ['topic'],
            },
        },
    },
];

// 实际执行工具的函数
// 这里用 LLM 来模拟工具执行，实际项目可以接真实 API
export async function executeTool(
    toolName: string,
    args: Record<string, string>,
    openai: OpenAI
): Promise<string> {

    const prompts: Record<string, string> = {
        web_search: `Simulate a web search for: "${args.query}". 
      Return realistic, factual search results in 2-3 paragraphs as if you searched the web right now.`,

        calculate: `Calculate this expression: "${args.expression}". 
      Show the step-by-step working and final answer clearly.`,

        summarize_text: `Summarize this text into ${args.max_points || 5} key bullet points:
      "${args.text}"
      Format as a clean bullet list.`,

        generate_outline: `Generate a ${args.depth || 'detailed'} outline for: "${args.topic}".
      Format as a numbered hierarchical outline.`,
    };

    const prompt = prompts[toolName];
    if (!prompt) return `Tool ${toolName} not found`;

    const response = await openai.chat.completions.create({
        model: 'anthropic/claude-haiku-4-5',
        max_tokens: 1000,
        messages: [
            {
                role: 'user',
                content: prompt,
            },
        ],
    });

    return response.choices[0].message.content ?? 'No Result';
}