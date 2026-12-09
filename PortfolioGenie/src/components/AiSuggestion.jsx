// Shows the text written by the AI. The user decides to use it or not.
function AiSuggestion({ text, onUse, onDismiss }) {
  return (
    <div className="ai-suggestion">
      <p className="ai-label">AI suggestion</p>
      <p>{text}</p>
      <div className="ai-actions">
        <button type="button" className="btn-main" onClick={onUse}>
          Use this text
        </button>
        <button type="button" className="btn-plain" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

export default AiSuggestion;
