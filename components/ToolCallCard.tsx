import { CheckCircle, XCircle, Loader2, Search, Calculator, FileText, List } from 'lucide-react';
import { ToolResult } from '@/lib/tools';

interface Props {
    toolResult: ToolResult;
}

// 每个工具对应的图标和颜色
const TOOL_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    web_search: {
        icon: <Search size={14} />,
        label: 'Web Search',
        color: '#6c63ff',
    },
    calculate: {
        icon: <Calculator size={14} />,
        label: 'Calculate',
        color: '#43e8b0',
    },
    summarize_text: {
        icon: <FileText size={14} />,
        label: 'Summarize',
        color: '#ff6584',
    },
    generate_outline: {
        icon: <List size={14} />,
        label: 'Generate Outline',
        color: '#ffd96a',
    },
};

export default function ToolCallCard({ toolResult }: Props) {
    const config = TOOL_CONFIG[toolResult.tool] ?? {
        icon: <List size={14} />,
        label: toolResult.tool,
        color: '#6b6b8a',
    };

    return (
        <div style={{
            background: 'var(--surface2)',
            border: `1px solid var(--border)`,
            borderLeft: `3px solid ${config.color}`,
            borderRadius: 10,
            padding: '1rem',
            animation: 'fadeUp 0.3s ease both',
            width: '100%',
        }}>
            {/* 工具名称 + 状态图标 */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.6rem',
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: config.color,
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.72rem',
                    fontWeight: 500,
                }}>
                    {config.icon}
                    {config.label}
                </div>

                {/* 状态图标 */}
                <div>
                    {toolResult.status === 'running' && (
                        <Loader2 size={14} color="var(--muted)" style={{ animation: 'spin 1s linear infinite' }} />
                    )}
                    {toolResult.status === 'success' && (
                        <CheckCircle size={14} color="#43e8b0" />
                    )}
                    {toolResult.status === 'error' && (
                        <XCircle size={14} color="#ff6584" />
                    )}
                </div>
            </div>

            {/* 工具输入参数 */}
            <div style={{
                background: 'var(--surface)',
                borderRadius: 6,
                padding: '0.5rem 0.7rem',
                marginBottom: '0.6rem',
                fontSize: '0.75rem',
                fontFamily: 'JetBrains Mono, monospace',
                color: 'var(--muted)',
            }}>
                {/* 显示第一个参数的值作为输入摘要 */}
                → {Object.values(toolResult.input ?? {})[0]?.slice(0, 80)}
                {(Object.values(toolResult.input ?? {})[0]?.length ?? 0) > 80 ? '...' : ''}
            </div>

            {/* 工具输出结果 */}
            {toolResult.output && toolResult.status !== 'running' && (
                <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--text)',
                    lineHeight: 1.7,
                    maxHeight: 120,
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                }}>
                    {toolResult.output.slice(0, 300)}
                    {toolResult.output.length > 300 ? '...' : ''}
                </div>
            )}

            <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}