'use client';

import React, { useState } from "react";
import { Sparkles, ChevronRight } from "lucide-react";

interface Props {
    onSubmit: (task: string) => void;
    isRunning: boolean;
}
// 示例任务，帮助用户快速上手
const EXAMPLE_TASKS = [
    'Research the latest trends in AI and create a structured summary',
    'Calculate the compound interest on $10,000 at 5% for 10 years and explain the result',
    'Create a detailed outline for a blog post about RAG systems',
    'Compare the pros and cons of React vs Vue and summarize the key differences',
];

export default function TaskInput({ onSubmit, isRunning }: Props) {
    const [task, setTask] = useState('');

    const handleSubmit = () => {
        if (!task.trim() || isRunning) return;
        onSubmit(task.trim());
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    }

    return (
        <div style={{ marginBottom: '2rem', animation: 'fadeUp 0.5s ease both' }}>
            {/* 输入框 */}
            <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: '1.5rem',
                marginBottom: '1rem',
            }}>
                <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.65rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                }}>
                    <Sparkles size={11} />
                    Task
                    <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>

                <textarea
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe a complex task for the agent to complete..."
                    disabled={isRunning}
                    style={{
                        width: '100%',
                        background: 'var(--surface2)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        color: 'var(--text)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.92rem',
                        lineHeight: 1.7,
                        padding: '0.8rem 1rem',
                        resize: 'none',
                        outline: 'none',
                        marginBottom: '1rem',
                        opacity: isRunning ? 0.5 : 1,
                        transition: 'border-color 0.2s',
                    }}
                />
                <button
                    onClick={handleSubmit}
                    disabled={!task.trim() || isRunning}
                    style={{
                        width: '100%',
                        padding: '0.85rem',
                        background: task.trim() && !isRunning ? 'var(--accent)' : 'var(--border)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 10,
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        cursor: task.trim() && !isRunning ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                    }}
                >
                    {isRunning ? 'Agent Running...' : 'Run Agent'}
                    {!isRunning && <ChevronRight size={16} />}
                </button>
            </div>

            {/* 示例任务 */}
            <div>
                <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                    marginBottom: '0.6rem',
                }}>
                    Examples
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {EXAMPLE_TASKS.map((example, i) => (
                        <button
                            key={i}
                            onClick={() => setTask(example)}
                            disabled={isRunning}
                            style={{
                                background: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 8,
                                padding: '0.6rem 0.9rem',
                                textAlign: 'left',
                                fontSize: '0.78rem',
                                color: 'var(--muted)',
                                cursor: isRunning ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s',
                                fontFamily: 'Inter, sans-serif',
                                lineHeight: 1.5,
                            }}
                            onMouseEnter={e => {
                                if (!isRunning) {
                                    (e.target as HTMLButtonElement).style.borderColor = 'var(--accent)';
                                    (e.target as HTMLButtonElement).style.color = 'var(--text)';
                                }
                            }}
                            onMouseLeave={e => {
                                (e.target as HTMLButtonElement).style.borderColor = 'var(--border)';
                                (e.target as HTMLButtonElement).style.color = 'var(--muted)';
                            }}
                        >
                            {example}
                        </button>
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(16px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div >
    )
}