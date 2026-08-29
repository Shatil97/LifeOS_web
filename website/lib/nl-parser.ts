export interface ParsedTaskInput {
  title: string;
  dueDate?: number;
  dueTime?: string;
  allDay: boolean;
  priority: "high" | "medium" | "low" | "none";
  tags: string[];
}

export function parseNaturalLanguageTask(input: string): ParsedTaskInput {
  let text = input.trim();
  let priority: "high" | "medium" | "low" | "none" = "none";
  const tags: string[] = [];
  let dueDate: number | undefined = undefined;
  let dueTime: string | undefined = undefined;
  let allDay = true;

  // 1. Extract Priority: !high, !med, !low, !p1, !p2, !p3, !urgent
  const priorityPatterns: [RegExp, "high" | "medium" | "low"][] = [
    [/\B!(?:high|urgent|p1)\b/i, "high"],
    [/\B!(?:med|medium|p2)\b/i, "medium"],
    [/\B!(?:low|p3)\b/i, "low"],
  ];

  for (const [pattern, prio] of priorityPatterns) {
    if (pattern.test(text)) {
      priority = prio;
      text = text.replace(pattern, " ");
      break;
    }
  }

  // 2. Extract Tags: #tagname
  const tagRegex = /\B#([\w-]+)\b/g;
  let tagMatch;
  while ((tagMatch = tagRegex.exec(text)) !== null) {
    tags.push(tagMatch[1]);
  }
  text = text.replace(tagRegex, " ");

  // 3. Extract Time: at 5pm, at 17:30, at 9:00am, 4pm, 10:30am
  const timeRegex = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i;
  const timeMatch = timeRegex.exec(text);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const meridiem = timeMatch[3].toLowerCase();

    if (meridiem === "pm" && hours < 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;

    dueTime = `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
    allDay = false;
    text = text.replace(timeRegex, " ");
  }

  // 4. Extract Dates
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (/\b(?:today|tonight)\b/i.test(text)) {
    dueDate = today.getTime();
    if (/\btonight\b/i.test(text) && !dueTime) {
      dueTime = "20:00";
      allDay = false;
    }
    text = text.replace(/\b(?:today|tonight)\b/gi, " ");
  } else if (/\b(?:tomorrow|tmrw)\b/i.test(text)) {
    const tmrw = new Date(today);
    tmrw.setDate(tmrw.getDate() + 1);
    dueDate = tmrw.getTime();
    text = text.replace(/\b(?:tomorrow|tmrw)\b/gi, " ");
  } else {
    // Check "next monday", "next friday", etc.
    const dayNames = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    const nextDayRegex = new RegExp(
      `\\b(?:next\\s+)?(${dayNames.join("|")})\\b`,
      "i"
    );
    const dayMatch = nextDayRegex.exec(text);
    if (dayMatch) {
      const targetDay = dayNames.indexOf(dayMatch[1].toLowerCase());
      const currentDay = today.getDay();
      let diff = targetDay - currentDay;
      if (diff <= 0) diff += 7;
      const targetDate = new Date(today);
      targetDate.setDate(targetDate.getDate() + diff);
      dueDate = targetDate.getTime();
      text = text.replace(nextDayRegex, " ");
    }
  }

  // Clean up extra spaces
  const cleanTitle = text.replace(/\s+/g, " ").trim();

  return {
    title: cleanTitle || input.trim(),
    dueDate,
    dueTime,
    allDay,
    priority,
    tags,
  };
}
