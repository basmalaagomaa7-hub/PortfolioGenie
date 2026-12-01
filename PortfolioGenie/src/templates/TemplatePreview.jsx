// ============================================================
// TemplatePreview
// Shows the template that matches the selected id.
//
// PROPS:
//   templateId -> "modern", "minimal" or "creative"
//   data       -> the portfolioData object from Member 2
//
// USAGE:
//   <TemplatePreview templateId={selectedTemplate} data={portfolioData} />
//
// WHY: Member 5 only needs this one line to show the right template.
// If the id is unknown, we show the Modern template so nothing breaks.
// ============================================================
import TemplateOne from "./TemplateOne/TemplateOne";
import TemplateTwo from "./TemplateTwo/TemplateTwo";
import TemplateThree from "./TemplateThree/TemplateThree";

function TemplatePreview({ templateId, data }) {
  if (templateId === "minimal") {
    return <TemplateTwo data={data} />;
  }

  if (templateId === "creative") {
    return <TemplateThree data={data} />;
  }

  // "modern" (and the default for anything else)
  return <TemplateOne data={data} />;
}

export default TemplatePreview;
