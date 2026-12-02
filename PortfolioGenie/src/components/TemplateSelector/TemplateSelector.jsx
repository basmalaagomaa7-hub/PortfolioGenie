// ============================================================
// TemplateSelector
// Shows the 3 templates as cards. The user clicks one to select it.
//
// PROPS:
//   selectedTemplate  -> the id that is selected now ("modern", "minimal" or "creative")
//   onSelectTemplate  -> a function; we call it with the new id when a card is clicked
//
// USAGE:
//   <TemplateSelector
//     selectedTemplate={selectedTemplate}
//     onSelectTemplate={setSelectedTemplate}
//   />
//
// This component does NOT keep its own state. The parent owns the
// selected value, so any page (Member 5's preview page, for example)
// can use it easily.
// ============================================================
import "./TemplateSelector.css";
import { templateList } from "../../templates";

function TemplateSelector({ selectedTemplate, onSelectTemplate }) {
  return (
    <div className="ts">
      <div className="ts-list">
        {templateList.map(function (template) {
          // Is this card the selected one?
          const isSelected = template.id === selectedTemplate;

          return (
            <button
              key={template.id}
              type="button"
              className={isSelected ? "ts-card ts-card-selected" : "ts-card"}
              onClick={function () {
                onSelectTemplate(template.id);
              }}
              aria-pressed={isSelected}
            >
              {/* Small drawing that looks like the template */}
              <div className={"ts-thumb ts-thumb-" + template.id}>
                <div className="ts-block ts-block-a"></div>
                <div className="ts-block ts-block-b"></div>
                <div className="ts-block ts-block-c"></div>
                <div className="ts-block ts-block-d"></div>
              </div>

              <div className="ts-info">
                <h3>{template.name}</h3>
                <p>{template.description}</p>
                {isSelected && <span className="ts-badge">Selected</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TemplateSelector;
