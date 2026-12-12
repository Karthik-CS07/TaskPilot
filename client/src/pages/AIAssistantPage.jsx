import { AlertCircle, Bot, Loader2, Send, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import Button from '../components/common/Button';

const SUGGESTED_PROMPTS = [
  'Break down a product launch project into weekly milestones',
  'Suggest priority levels for overdue tasks in my queue',
  'Summarize what I should focus on first today',
];

/**
 * AI Assistant interface clearly indicating pending Gemini AI backend integration.
 */
function AIAssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const sendPrompt = (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsSending(true);

    // Honest system response because the Gemini AI backend endpoint is scheduled for Phase 6
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `system-${Date.now()}`,
          sender: 'system',
          content:
            'AI Assistant backend integration (Gemini API) is not yet connected in Phase 5. Your prompt was not sent to an AI model—once the AI endpoint is implemented in the next phase, real task breakdowns and productivity guidance will appear here.',
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setIsSending(false);
    }, 300);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            AI Assistant
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Conversational planning workspace prepared for Gemini AI integration.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E8A23A]/35 bg-[#E8A23A]/10 px-3 py-1 text-xs font-semibold text-[#b87b1d]">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          AI Backend Not Connected (Phase 6)
        </span>
      </div>

      {/* Chat container */}
      <div className="flex h-[calc(100vh-15rem)] min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-[#E7E9F0] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#6257E8]/10 text-[#6257E8]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#171923]">
                TaskPilot AI Planner
              </p>
              <p className="text-xs text-[#737987]">
                Frontend workspace ready for Gemini API endpoints
              </p>
            </div>
          </div>

          {messages.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMessages([])}
              disabled={isSending}
            >
              Clear Chat
            </Button>
          ) : null}
        </div>

        {/* Messages area */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#F7F8FC]/60 p-5">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6257E8]/10 text-[#6257E8]">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-[#171923]">
                AI Assistant Workspace
              </h2>
              <p className="mt-1.5 text-sm text-[#737987]">
                Gemini AI endpoints are not connected yet. You can preview the
                chat interface below using one of the sample prompts or your own
                message.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-xs font-medium text-[#171923] shadow-2xs hover:border-[#6257E8]/40 hover:text-[#6257E8]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    isUser ? 'flex-row-reverse' : ''
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? 'bg-[#6257E8] text-white'
                        : 'border border-[#E7E9F0] bg-white text-[#737987]'
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-[#E8A23A]" aria-hidden="true" />
                    )}
                  </span>

                  <div
                    className={`max-w-xl rounded-2xl px-4 py-3 text-sm ${
                      isUser
                        ? 'bg-[#6257E8] text-white'
                        : 'border border-[#E8A23A]/30 bg-white text-[#171923]'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <p
                      className={`mt-1.5 text-[11px] ${
                        isUser ? 'text-white/75' : 'text-[#737987]'
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              );
            })
          )}

          {isSending ? (
            <div className="flex items-center gap-2 text-xs text-[#737987]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6257E8]" />
              <span>Checking AI connection...</span>
            </div>
          ) : null}
        </div>

        {/* Input bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-[#E7E9F0] bg-white p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask TaskPilot AI to plan tasks or break down goals..."
            aria-label="Message TaskPilot AI"
            disabled={isSending}
            className="flex-1 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#171923] placeholder:text-[#737987] focus:border-[#6257E8] focus:bg-white focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!input.trim() || isSending}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistantPage;
