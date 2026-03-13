'use client';

import ReactMarkdown from 'react-markdown';
import { Brain, CheckCircle, Loader2 } from "lucide-react";
import ToolCallCard from "./ToolCallCard";
import { ToolResult } from "@/lib/tools";

// Agent 执行过程中每一步数据结构
export interface AgentStep {
    type: 'thinking' | 'tool' | 'final';
    content?: string;           // 最终答案的文字内容
    toolResult?: ToolResult;    // 工具调用的详细信息
    iteration?: number;         // 执行轮次
}

interface Props {
    steps: AgentStep[];
    isRunning: boolean;
}

export default function AgentTimeline({ steps, isRunning }: Props) {
    if (!steps.length && !isRunning) return null;
    return (
        <div style={{ marginTop: '2rem', animation: 'fadeUp 0.4s ease both' }}>
            <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.65rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                marginBottom: '1.2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
            }}>
                Agent Execution
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                {
                    isRunning && (
                        <Loader2 size={12} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
                    )
                }
            </div>

            {/* 时间轴容器 */}
            <div style={{ position: 'relative' }}>
                {/* 左侧竖线 */}
                <div style={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: '100%', background: 'var(--border)' }}>
                    {steps.map((step, i) => (
                        <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            {/* 时间轴节点图标 */}
                            <div style={{
                                width: 30,
                                height: 30,
                                borderRadius: '50%',
                                background: 'var(--surface)',
                                border: `1px solid ${step.type === 'final' ? '#43e8b0' :
                                    step.type === 'thinking' ? 'var(--accent)' : 'var(--border)'
                                    }`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                zIndex: 1,
                            }}>
                                {step.type === 'thinking' && (
                                    <Brain size={13} color="var(--accent)" />
                                )}
                                {step.type === 'tool' && (
                                    <div style={{
                                        width: 8, height: 8,
                                        borderRadius: '50%',
                                        background: 'var(--muted)',
                                    }} />
                                )}
                                {step.type === 'final' && (
                                    <CheckCircle size={13} color="#43e8b0" />
                                )}
                            </div>

                            {/* 步骤内容 */}
                            <div style={{
                                flex: 1,
                                paddingTop: 4,
                            }}>
                                {step.type === 'thinking' && (
                                    <div style={{
                                        fontFamily: 'JetBrains Mono, monospace',
                                        fontSize: '0.72rem',
                                        color: 'var(--accent)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                    }}>
                                        <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} />
                                        Thinking... (iteration {(step.iteration ?? 0) + 1})
                                    </div>
                                )}
                                {/* 工具调用步骤 */}
                                {step.type === 'tool' && step.toolResult && (
                                    <div style={{ width: '100%' }}>
                                        <ToolCallCard toolResult={step.toolResult} />
                                    </div>
                                )}
                                {/* 最终答案 */}
                                {step.type === 'final' && step.content && (
                                    <div style={{
                                        background: 'var(--surface)',
                                        border: '1px solid rgba(16,185,129,0.3)',
                                        borderRadius: 12,
                                        padding: '1.5rem',
                                    }}>
                                        <div style={{
                                            fontFamily: 'JetBrains Mono, monospace',
                                            fontSize: '0.65rem',
                                            color: 'var(--accent3)',
                                            letterSpacing: '0.1em',
                                            textTransform: 'uppercase',
                                            marginBottom: '1rem',
                                        }}>
                                            Final Answer
                                        </div>
                                        <div style={{ fontSize: '0.88rem', lineHeight: 1.8, color: 'var(--text)' }}>
                                            <ReactMarkdown
                                                components={{
                                                    h1: ({ children }) => <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.2rem', fontWeight: 700, margin: '1rem 0 0.5rem' }}>{children}</h1>,
                                                    h2: ({ children }) => <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1rem', fontWeight: 700, margin: '1rem 0 0.5rem', color: 'var(--accent)' }}>{children}</h2>,
                                                    h3: ({ children }) => <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '0.9rem', fontWeight: 600, margin: '0.8rem 0 0.4rem', color: 'var(--accent3)' }}>{children}</h3>,
                                                    p: ({ children }) => <p style={{ marginBottom: '0.6rem' }}>{children}</p>,
                                                    ul: ({ children }) => <ul style={{ paddingLeft: '1.2rem', marginBottom: '0.6rem' }}>{children}</ul>,
                                                    ol: ({ children }) => <ol style={{ paddingLeft: '1.2rem', marginBottom: '0.6rem' }}>{children}</ol>,
                                                    li: ({ children }) => <li style={{ marginBottom: '0.3rem' }}>{children}</li>,
                                                    strong: ({ children }) => <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>{children}</strong>,
                                                    code: ({ children }) => <code style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem', background: 'var(--surface2)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>{children}</code>,
                                                }}
                                            >
                                                {step.content}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* 正在运行时显示加载节点 */}
                    {isRunning && (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{
                                width: 30,
                                height: 30,
                                borderRadius: '50%',
                                background: 'var(--surface)',
                                border: `1px solid ${'var(--border)'}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                zIndex: 1,
                            }}>
                                <Loader2 size={13} color="var(--muted)" style={{ animation: 'spin 1s linear infinite' }} />
                            </div>
                            <div style={{
                                fontFamily: 'DM Mono monospace',
                                fontSize: '0.72rem',
                                color: 'var(--muted)',
                            }}>
                                Processing...
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
