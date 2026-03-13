'use client';

import { useState } from 'react';
import TaskInput from '@/components/TaskInput';
import AgentTimeline, { AgentStep } from '@/components/AgentTimeline';
import { ToolResult } from '@/lib/tools';

export default function Home() {
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const handleSubmit = async (task: string) => {
    // 重置上一次的执行结果
    setSteps([]);
    setIsRunning(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });

      if (!res.ok || !res.body) throw new Error('Agent request failed');

      // 用 ReadableStream 读取 SSE 数据
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finished = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done || finished) break;

        // 把二进制数据解码成字符串，加入缓冲区
        buffer += decoder.decode(value, { stream: true });

        // SSE 每条消息以 \n\n 结尾，按此分割
        const lines = buffer.split('\n\n');

        // 最后一个可能是不完整的消息，留在缓冲区
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          // SSE 格式是 "data: {...}"，去掉前缀取 JSON 部分
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6);

          try {
            const event = JSON.parse(raw);
            handleEvent(event);
            // 收到 final 或 error 就停止读取
            if (event.type === 'final' || event.type === 'error') {
              finished = true;
              break;
            }
          } catch {
            // 忽略解析失败的行
          }
        }
      }
    } catch (err) {
      setSteps(prev => [...prev, {
        type: 'final',
        content: err instanceof Error ? err.message : 'Something went wrong.',
      }]);
    } finally {
      setIsRunning(false);
    }
  };

  // 根据 SSE 事件类型更新 UI 状态
  const handleEvent = (event: {
    type: string;
    iteration?: number;
    toolCallId?: string;
    tool?: string;
    input?: Record<string, string>;
    output?: string;
    status?: ToolResult['status'];
    content?: string;
    message?: string;
  }) => {
    switch (event.type) {
      // Agent 开始新一轮思考
      case 'thinking':
        setSteps(prev => [...prev, {
          type: 'thinking',
          iteration: event.iteration,
        }]);
        break;

      // 工具开始执行，先显示 running 状态
      case 'tool_start':
        setSteps(prev => [...prev, {
          type: 'tool',
          toolResult: {
            tool: event.tool!,
            input: event.input!,
            output: '',
            status: 'running',
          },
        }]);
        break;

      // 工具执行完成，找到对应的 running 卡片更新它
      case 'tool_end':
        setSteps(prev => {
          // 从后往前找最近一个同名的 running 工具，更新其状态
          const updated = [...prev];
          for (let i = updated.length - 1; i >= 0; i--) {
            const step = updated[i];
            if (
              step.type === 'tool' &&
              step.toolResult?.tool === event.tool &&
              step.toolResult?.status === 'running'
            ) {
              updated[i] = {
                ...step,
                toolResult: {
                  tool: event.tool!,
                  input: event.input!,
                  output: event.output!,
                  status: event.status!,
                },
              };
              break;
            }
          }
          return updated;
        });
        break;

      // 任务完成，显示最终答案
      case 'final':
        setSteps(prev => [...prev, {
          type: 'final',
          content: event.content,
        }]);
        break;

      // 发生错误
      case 'error':
        setSteps(prev => [...prev, {
          type: 'final',
          content: `Error: ${event.message}`,
        }]);
        break;
    }
  };

  return (
    <main>
      {/* 背景光晕 */}
      <div style={{
        position: 'fixed', inset: 0,
        background: `  
        radial-gradient(ellipse 50% 40% at 0% 0%, rgba(245,158,11,0.07) 0%, transparent 60%),
        radial-gradient(ellipse 40% 50% at 100% 100%, rgba(16,185,129,0.05) 0%, transparent 60%)
        `,
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '0 2rem 4rem',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Header */}
        <header style={{
          padding: '2rem 0 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)',
          marginBottom: '3rem',
        }}>
          <div style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 800,
            fontSize: '1.3rem',
            letterSpacing: '-0.02em',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <div style={{
              width: 8, height: 8,
              background: 'var(--accent)',
              borderRadius: '50%',
              animation: 'pulse 2s ease-in-out infinite',
            }} />
            Agent Assistant
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.65rem',
            padding: '0.25rem 0.75rem',
            border: '1px solid var(--border)',
            borderRadius: 100,
            color: 'var(--muted)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            ReAct Agent
          </div>
        </header>

        {/* Hero */}
        <div style={{ marginBottom: '2.5rem', animation: 'fadeUp 0.5s ease both' }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.7rem',
            color: 'var(--accent)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: '0.8rem',
          }}>
            ⚡ Multi-step reasoning + tool use
          </div>
          <h1 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: 'clamp(1.8rem, 4vw, 3rem)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            marginBottom: '0.6rem',
          }}>
            Give the agent a <span style={{
              background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>complex task</span>
          </h1>
          <p style={{
            color: 'var(--muted)',
            fontSize: '0.95rem',
            fontWeight: 300,
            lineHeight: 1.7,
          }}>
            Watch the agent break it down, call tools, and synthesize a final answer —
            all in real time.
          </p>
        </div>

        {/* 主体布局：左侧输入，右侧时间轴 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '360px 1fr',
          gap: '2rem',
          alignItems: 'start',
        }}>
          {/* 左侧：任务输入 */}
          <div style={{ position: 'sticky', top: '2rem' }}>
            <TaskInput onSubmit={handleSubmit} isRunning={isRunning} />
          </div>

          {/* 右侧：Agent 执行时间轴 */}
          <div>
            <AgentTimeline steps={steps} isRunning={isRunning} />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      `}</style>
    </main>
  );
}