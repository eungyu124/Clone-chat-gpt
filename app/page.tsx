'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Smile, Paperclip, Send, User } from 'lucide-react';

// 타임스탬프 포맷 함수
function formatTime(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? '오후' : '오전';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${ampm} ${displayHours}:${displayMinutes}`;
}

export default function Home() {
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const [input, setInput] = useState('');

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 font-sans">
      <div className="mx-auto my-8 w-full max-w-4xl rounded-2xl bg-white shadow-xl overflow-hidden">
        {/* 헤더 */}
        <div className="relative bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500 px-6 py-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-600">
                <span className="text-xl font-bold text-white">채</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">채팅</h1>
                <p className="mt-1 text-sm text-white/90">
                  자연스럽고 원활한 소통과 연결을 위한 실시간 채팅 인터페이스입니다.
                </p>
              </div>
            </div>
            <button className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 메시지 영역 */}
        <div className="flex h-[600px] flex-col gap-4 overflow-y-auto bg-white p-6">
          {messages.length === 0 && (
            <div className="flex h-full items-center justify-center text-gray-400">
              메시지를 입력하여 대화를 시작하세요.
            </div>
          )}

          {messages.map((message, index) => {
            const messageDate = new Date();
            const isRecent = index === messages.length - 1;
            const prevMessage = index > 0 ? messages[index - 1] : null;
            const showTimestamp = !prevMessage || prevMessage.role !== message.role;

            return (
              <div
                key={message.id}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div className="flex max-w-[75%] flex-col gap-1">
                  {message.role === 'assistant' && (
                    <div className="flex items-center gap-2 px-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                      <span className="text-xs font-medium text-gray-600">AI 어시스턴트</span>
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">
                      {message.parts.map((part, partIndex) =>
                        part.type === 'text' ? (
                          <span key={partIndex}>{part.text}</span>
                        ) : null
                      )}
                    </div>
                  </div>
                  {showTimestamp && (
                    <div
                      className={`px-2 text-xs text-gray-400 ${
                        message.role === 'user' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {isRecent ? '방금 전' : formatTime(messageDate)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* 로딩 상태 */}
          {(status === 'submitted' || status === 'streaming') && (
            <div className="flex justify-start">
              <div className="flex max-w-[75%] flex-col gap-1">
                <div className="flex items-center gap-2 px-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-600">Assistant</span>
                </div>
                <div className="rounded-2xl bg-gray-100 px-4 py-3">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]"></div>
                    <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]"></div>
                    <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 에러 상태 */}
          {error && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-red-50 px-4 py-3 text-red-800">
                <div>오류가 발생했습니다. 다시 시도해주세요.</div>
              </div>
            </div>
          )}
        </div>

        {/* 입력 영역 */}
        <div className="border-t border-gray-200 bg-white p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim() && status === 'ready') {
                sendMessage({ text: input });
                setInput('');
              }
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center text-gray-400 transition-colors hover:text-gray-600"
            >
              <Smile className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== 'ready'}
              placeholder="답장 입력..."
              className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:bg-gray-100 disabled:text-gray-400"
            />
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center text-gray-400 transition-colors hover:text-gray-600"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <Button
              type="submit"
              disabled={status !== 'ready' || !input.trim()}
              className="h-10 w-10 rounded-full bg-purple-600 p-0 text-white hover:bg-purple-700 disabled:bg-gray-300 disabled:text-gray-500"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
