import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { ChatText, PaperPlaneRight, Sparkle } from "@phosphor-icons/react";
import { useAssistant } from "@/lib/assistant-context";
import { RenderTree } from "@/components/rendering/RenderTree";
import { ActivityTrace } from "./ActivityTrace";
import { AiTriggerButton } from "./AiTriggerButton";
import { QuestionOptions } from "./QuestionOptions";
import { Button, Drawer, Input, cn } from "@/components/ui";

const MSG_BASE =
  "max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-[0.85rem] leading-relaxed";
const MSG_MARKDOWN =
  "max-w-[85%] break-words rounded-lg px-3 py-2 text-[0.85rem] leading-relaxed";

/** Ripulisce i marcatori markdown dalla risposta in streaming, come fa il backend a fine risposta. */
function cleanStreamingReply(text: string): string {
  const display = text.split("---RELATED---")[0];
  return display
    .replace(/\[\[(.+?)\]\]/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/`([^`]+)`/g, "$1");
}

/**
 * Pannello AI globale: conosce la pagina aperta e lascia decidere a JEV l'agente da usare.
 * Fuori da una pagina esistente il Bibliotecario chiede di cosa vuole parlare.
 */
export function AIChatPanel() {
  const {
    isOpen,
    close,
    toggle,
    pageId,
    pageTitle,
    agents,
    history,
    tabs,
    switchConversation,
    liveActivity,
    streamingReply,
    isLoading,
    agentName,
    agentRole,
    needsTopic,
    question,
    preview,
    send,
    answerQuestionSelection,
  } = useAssistant();

  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isLoading, streamingReply]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isLoading) return;
      void send(trimmed);
      setInput("");
    },
    [input, isLoading, send],
  );

  const hasPageContext = Boolean(pageId && pageTitle);
  const hasOptions = Boolean(question && question.options.length > 0);
  const canType = !question || question.allowFreeText;

  const placeholder = question
    ? "Scrivi la tua risposta…"
    : needsTopic
      ? "Scrivi un argomento o una domanda…"
      : hasPageContext
        ? "Chiedi, aggiungi o crea un nuovo argomento…"
        : "Di cosa vuoi parlare?";

  const emptyHint = hasPageContext
    ? `Stai leggendo "${pageTitle}". Chiedi qualcosa su questa pagina o dimmi cosa vuoi aggiungere o creare.`
    : "Di cosa vuoi parlare? Scrivi un argomento o una domanda: il bibliotecario chiamerà lo specialista giusto.";

  return (
    <>
      <Drawer
        open={isOpen}
        onClose={toggle}
        onOpen={toggle}
        push
        tone="dark"
        ariaLabel="Assistente AI"
        title={
          <span className="inline-flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-2">
              <Sparkle size={14} weight="fill" className="text-[#7cc4ff]" />
              Assistente AI
            </span>
            {agentName && (
              <span className="pl-[22px] text-[0.7rem] font-normal text-white/50">
                {agentName}
                {agentRole ? ` · ${agentRole}` : ""}
              </span>
            )}
          </span>
        }
        footer={
          hasOptions ? null : (
            <form className="flex items-center gap-2" onSubmit={handleSubmit}>
              <Input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading || !canType}
                autoComplete="off"
                aria-label={placeholder}
                className="h-11"
                tone="dark"
              />
              <Button
                type="submit"
                variant="primaryOnDark"
                size="iconLg"
                disabled={isLoading || !input.trim()}
                aria-label="Invia"
              >
                <PaperPlaneRight size={16} weight="duotone" />
              </Button>
            </form>
          )
        }
      >
        <div className="flex flex-1 flex-col gap-2 px-4 py-3">
          {tabs.length > 0 && (
            <div className="sticky top-0 z-10 -mx-4 -mt-3 mb-1 flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-ink/95 px-4 py-2 backdrop-blur">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => switchConversation(tab)}
                  title={tab.title}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[0.75rem] font-medium transition-colors",
                    tab.active
                      ? "border-white/15 bg-white/10 text-white"
                      : "border-transparent text-white/55 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <ChatText size={12} />
                  <span className="max-w-[140px] truncate">{tab.title}</span>
                </button>
              ))}
            </div>
          )}
          {history.length === 0 && !isLoading && (
            <div className="flex flex-col gap-3 px-2 py-3">
              <p className="m-0 text-center text-[0.82rem] leading-relaxed text-white/60">
                {emptyHint}
              </p>
              {agents.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.72rem] text-white/40">
                    Personale della biblioteca
                  </span>
                  {agents.map((agent) => (
                    <div
                      key={agent.id}
                      className="rounded-md bg-white/[0.06] px-3 py-2"
                    >
                      <div className="text-[0.8rem] font-medium text-white/85">
                        {agent.name}
                      </div>
                      <div className="text-[0.72rem] text-white/50">
                        {agent.role}
                      </div>
                      {agent.skills.length > 0 && (
                        <div className="mt-0.5 text-[0.68rem] text-white/40">
                          {agent.skills.map((skill) => skill.name).join(" · ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {history.map((msg, i) => {
            const related = msg.relatedPage;
            const hasBlocks =
              msg.role === "assistant" &&
              msg.replyBlocks &&
              msg.replyBlocks.length > 0;
            return (
              <div key={i} className="flex flex-col gap-1.5">
                {msg.role === "assistant" &&
                  msg.activity &&
                  msg.activity.length > 0 && (
                    <ActivityTrace steps={msg.activity} />
                  )}
                {msg.content && (
                  <div
                    className={`${hasBlocks ? MSG_MARKDOWN : MSG_BASE}${msg.role === "user" ? " self-end bg-blue text-white" : " self-start bg-white/10 text-white"}`}
                  >
                    {hasBlocks ? (
                      <RenderTree nodes={msg.replyBlocks!} tone="dark" />
                    ) : (
                      msg.content
                    )}
                  </div>
                )}
                {msg.role === "assistant" && related && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      navigate(`/pages/${related.id}`);
                    }}
                    className="self-start text-[0.78rem] text-[#7cc4ff] underline-offset-2 hover:underline"
                  >
                    Apri la pagina «{related.title}»
                  </button>
                )}
              </div>
            );
          })}
          {question && question.options.length > 0 && !isLoading && (
            <QuestionOptions
              question={question}
              disabled={isLoading}
              onSubmit={(labels, otherText) =>
                void answerQuestionSelection(labels, otherText)
              }
            />
          )}
          {isLoading && (
            <div className="flex flex-col gap-1.5">
              {liveActivity.length > 0 && (
                <ActivityTrace steps={liveActivity} live />
              )}
              {streamingReply ? (
                <div
                  className={`${MSG_BASE} self-start bg-white/10 text-white`}
                >
                  {cleanStreamingReply(streamingReply)}
                </div>
              ) : (
                <div
                  className={`${MSG_BASE} self-start bg-white/10 italic text-white/60`}
                >
                  Elaborando…
                </div>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>
      </Drawer>
      {!isOpen && !preview && <AiTriggerButton onClick={toggle} />}
    </>
  );
}
