type Translation = (text: string) => string;

/** Localize text emitted by shared widgets and server-rendered views. */
export function localizeVisibleText(translate: Translation) {
  const textStates = new WeakMap<Text, { source: string; rendered: string }>();
  const attributeStates = new WeakMap<Element, Map<string, { source: string; rendered: string }>>();
  const attributes = ["title", "placeholder", "aria-label", "aria-description", "aria-valuetext", "alt"];
  const excluded = "script, style, noscript, code, pre, [contenteditable], [translate='no'], [data-translation-skip]";
  let pending = false;
  let wasHindi = false;

  const visibleTranslation = (text: string) => {
    if (document.documentElement.lang !== "hi" || !text.trim()) return text;
    const key = text.trim().replace(/\s+/g, " ");
    const result = translate(key);
    return key === result ? text : text.replace(text.trim(), () => result);
  };

  function updateText(node: Text) {
    const current = node.data;
    const state = textStates.get(node);
    const source = state?.rendered === current ? state.source : current;
    const rendered = visibleTranslation(source);
    textStates.set(node, { source, rendered });
    if (rendered !== current) node.data = rendered;
  }

  function updateAttributes(element: Element) {
    let states = attributeStates.get(element);
    if (!states) {
      states = new Map();
      attributeStates.set(element, states);
    }
    for (const attribute of attributes) {
      const current = element.getAttribute(attribute);
      if (current === null) {
        states.delete(attribute);
        continue;
      }
      const state = states.get(attribute);
      const source = state?.rendered === current ? state.source : current;
      const rendered = visibleTranslation(source);
      states.set(attribute, { source, rendered });
      if (rendered !== current) element.setAttribute(attribute, rendered);
    }
  }

  function apply() {
    pending = false;
    const isHindi = document.documentElement.lang === "hi";
    if (!isHindi && !wasHindi) return;
    wasHindi = isHindi;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node instanceof Element && node.matches(excluded) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node instanceof Text) updateText(node);
      else if (node instanceof Element) updateAttributes(node);
    }
    const title = document.head.querySelector("title")?.firstChild;
    if (title instanceof Text) updateText(title);
    observer.takeRecords();
  }

  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    queueMicrotask(apply);
  });

  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  apply();
}

export function translateHindi(text: string, dictionary: Map<string, string>): string {
  const direct = dictionary.get(text.toLocaleLowerCase("en"));
  if (direct) return direct;
  const title = text.match(/^(.+) - MDMS$/);
  if (title) return (dictionary.get(title[1].toLowerCase()) ?? title[1]) + " - MDMS";

  const date = text.match(/^(\d{1,2}) ([A-Za-z]{3,9}) (\d{4})(.*)$/);
  if (date && dictionary.has(date[2].toLowerCase())) {
    return date[1] + " " + dictionary.get(date[2].toLowerCase()) + " " + date[3] + date[4];
  }

  const patterns: [RegExp, string][] = [
    [/^Select meter (.+)$/i, "मीटर $1 चुनें"],
    [/^Select (\d+) meters?$/i, "$1 मीटर चुनें"],
    [/^(\d+) selected$/i, "$1 चुने गए"],
    [/^Import (\d+) rows?$/i, "$1 पंक्तियाँ आयात करें"],
    [/^Imported (\d+) rows? and accepted (\d+) credential emails?\.$/i, "$1 पंक्तियाँ आयात की गईं और $2 क्रेडेंशियल ईमेल स्वीकार किए गए।"],
    [/^(\d+) of (\d+)$/i, "$2 में से $1"],
    [/^No results for (.+)$/i, "$1 के लिए कोई परिणाम नहीं मिला"],
    [/^Export (CSV|PDF)$/i, "$1 निर्यात करें"],
    [/^Download (CSV|PDF)$/i, "$1 डाउनलोड करें"],
    [/^(.+) account details and preferences\.$/i, "$1 खाते की जानकारी और प्राथमिकताएँ।"],
    [/^Deactivate (.+)\?$/i, "$1 को निष्क्रिय करें?"],
    [/^Activate (.+)\?$/i, "$1 को सक्रिय करें?"],
    [/^Showing (\d+) to (\d+) of (\d+)(.*)$/i, "$3 में से $1 से $2 तक दिख रहे हैं$4"],
    [/^Welcome back, (.+)!$/i, "फिर से स्वागत है, $1!"],
    [/^Welcome, (.+)$/i, "स्वागत है, $1"],
    [/^Page (\d+) of (\d+)$/i, "$2 में से पृष्ठ $1"],
    [/^(\d+) unread$/i, "$1 अपठित"],
    [/^Notifications \((\d+) unread\)$/i, "सूचनाएँ ($1 अपठित)"],
    [/^(\d+) records?$/i, "$1 रिकॉर्ड"],
    [/^(\d+) readings?$/i, "$1 रीडिंग"],
    [/^(\d+) customers?$/i, "$1 ग्राहक"],
    [/^(\d+) zones?$/i, "$1 क्षेत्र"],
    [/^(\d+) meters?$/i, "$1 मीटर"],
    [/^(\d+) matching accounts?$/i, "$1 मेल खाते खाते"],
    [/^(\d+) active zones?$/i, "$1 सक्रिय क्षेत्र"],
    [/^(\d+) unresolved critical alerts?$/i, "$1 अनसुलझे गंभीर अलर्ट"],
    [/^Out of (\d+) meters$/i, "कुल $1 मीटरों में से"],
    [/^Out of (\d+) customers$/i, "कुल $1 ग्राहकों में से"],
    [/^Out of (\d+) accounts$/i, "कुल $1 खातों में से"],
    [/^Last synced: ?(.*)$/i, "अंतिम सिंक: $1"],
    [/^Due (\d.*)$/i, "देय तारीख $1"],
    [/^Week (\d+)$/i, "सप्ताह $1"],
    [/^Showing (\d+) zones?$/i, "$1 क्षेत्र दिख रहे हैं"],
    [/^\(([\d,.]+) kWh\)$/i, "($1 किलोवाट-घंटा)"],
    [/^([+−-]?[\d,.]+) kWh$/i, "$1 किलोवाट-घंटा"],
    [/^([\d,.]+) kWh (.+)$/i, "$1 किलोवाट-घंटा $2"],
    [/^(.+) · (\d+) readings$/i, "$1 · $2 रीडिंग"],
    [/^© (\d+) MDMS\. All rights reserved\.$/i, "© $1 एमडीएमएस। सर्वाधिकार सुरक्षित।"],
  ];
  for (const [pattern, replacement] of patterns) {
    if (pattern.test(text)) return text.replace(pattern, replacement);
  }
  return text;
}
