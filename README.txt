PORTFOLIOGENIE - MEMBER 3: TEMPLATES & DESIGN
=============================================

WHAT THIS PART DOES
- 3 portfolio templates: Modern, Minimal, Creative (all responsive)
- A template selection component (3 cards with small previews)
- All templates receive the SAME portfolioData object from Member 2
  (field names are NOT changed).

FOLDERS (copy these into your project's src/ folder)
  src/components/TemplateSelector/   -> TemplateSelector.jsx + .css
  src/templates/                     -> TemplateOne, TemplateTwo, TemplateThree,
                                        shared/helpers.js, index.js, TemplatePreview.jsx
  src/data/samplePortfolioData.js    -> sample data for testing only (optional)

NOT part of the real app (do not copy):
  src/demo/, src/App.jsx, src/main.jsx, tests/   -> only for testing Member 3 alone.

IDS FOR THE TEMPLATES
  "modern"   -> TemplateOne
  "minimal"  -> TemplateTwo
  "creative" -> TemplateThree

COMPONENTS AND PROPS
1) TemplateSelector
   import TemplateSelector from "./components/TemplateSelector/TemplateSelector";
   props:  selectedTemplate  (string)   the id that is selected now
           onSelectTemplate  (function) called with the new id when a card is clicked

2) TemplateOne / TemplateTwo / TemplateThree
   import TemplateOne from "./templates/TemplateOne/TemplateOne";
   props:  data  (object)  the portfolioData object from Member 2

3) TemplatePreview   (easiest way to show the selected template)
   import TemplatePreview from "./templates/TemplatePreview";
   props:  templateId (string)  "modern" | "minimal" | "creative"
           data       (object)  the portfolioData object from Member 2
   If templateId is unknown, the Modern template is shown.

INTEGRATION EXAMPLE (for Member 5)
-----------------------------------
import { useState } from "react";
import TemplateSelector from "./components/TemplateSelector/TemplateSelector";
import TemplatePreview from "./templates/TemplatePreview";

function PreviewPage({ portfolioData }) {   // portfolioData = saved object from Member 2's onSave
  const [selectedTemplate, setSelectedTemplate] = useState("modern");

  return (
    <div>
      <TemplateSelector
        selectedTemplate={selectedTemplate}
        onSelectTemplate={setSelectedTemplate}
      />
      <TemplatePreview templateId={selectedTemplate} data={portfolioData} />
    </div>
  );
}

Notes:
- The selected template is just a string (selectedTemplate). Member 5 can store it
  wherever the team decides (state, context, localStorage). Member 3 assumes nothing.
- Member 2's onSave(portfolioData) object can be passed to "data" directly.

DATA STRUCTURE (from the Member 2 handoff guide - unchanged)
  { name, professionalTitle, bio,
    education: [{ institution, degree, startDate, endDate }],
    skills: [string],
    projects: [{ title, description, technologies: [string], link }],
    experience: [{ role, organization, description }],
    contact: { email, linkedin, github, website } }

HOW MISSING DATA IS HANDLED
- getSafeData() (templates/shared/helpers.js) runs first in every template.
- Empty sections are hidden. Blank list entries (like Member 2's empty starter
  entry) are removed. Missing/null data never crashes.
- Links without "https://" get it added; email becomes a mailto: link.
- If there is no name, the placeholder "Your Name" is shown.

STYLING
- Plain CSS. Every class has a prefix (t1-, t2-, t3-, ts-) so nothing clashes
  with other members' CSS. No global styles in the real components.
- Colors and fonts are CSS variables at the top of each .css file
  (look for the "Easy-to-change colors" comment) - change them there.

RUN THE DEMO / TESTS (stand-alone)
  npm install
  npm run dev           -> opens the demo page (choose template + test data)
  npm run build         -> checks the project builds
  npm run test:render   -> automatic checks (complete, empty, partial, null, messy data)

TEAM DECISIONS NEEDED
1) Where the selected template id is stored (state / context / localStorage) - Member 5.
2) Final colors/fonts for the selector (templates stay independent on purpose).
3) Should empty sections show a message instead of being hidden? (now: hidden)
4) Dates: if only startDate is given, we show "2026 - Present". OK for everyone?
