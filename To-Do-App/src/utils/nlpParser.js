const DAY_NAMES = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

const PRIORITY_MAP = {
  urgent: 'urgent',
  p1: 'urgent',
  high: 'high',
  p2: 'high',
  med: 'medium',
  medium: 'medium',
  p3: 'medium',
  low: 'low',
  p4: 'low',
};

/**
 * Pure in-code natural language quick-add parser.
 * Example: "Submit report tomorrow 5pm !high #work ~30m every week"
 */
export function parseNaturalTask(rawInput, referenceDate = new Date()) {
  if (!rawInput || !rawInput.trim()) {
    return {
      title: '',
      dueDate: null,
      priority: 'medium',
      tags: [],
      estimatedMinutes: null,
      recurrence: 'none',
      hasTokens: false,
    };
  }

  let text = rawInput.trim();
  const tags = [];
  let priority = 'medium';
  let estimatedMinutes = null;
  let recurrence = 'none';
  let hasExplicitDate = false;
  let hasExplicitTime = false;
  const targetDate = new Date(referenceDate);
  targetDate.setSeconds(0, 0);

  // 1. Extract tags (#tag)
  text = text.replace(/(?:^|\s)#([a-zA-Z0-9_-]{1,24})/g, (_, tag) => {
    const normalized = tag.toLowerCase();
    if (!tags.includes(normalized)) tags.push(normalized);
    return ' ';
  });

  // 2. Extract priority (!urgent, !high, !med, !low, !p1..p4)
  text = text.replace(/(?:^|\s)!(urgent|high|medium|med|low|p[1-4])\b/gi, (_, p) => {
    priority = PRIORITY_MAP[p.toLowerCase()] || 'medium';
    return ' ';
  });

  // 3. Extract duration (~30m, ~1.5h, ~2h, ~45min)
  text = text.replace(/(?:^|\s)~(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes)\b/gi, (_, num, unit) => {
    const val = parseFloat(num);
    if (!Number.isNaN(val) && val > 0) {
      const isHours = unit.toLowerCase().startsWith('h');
      estimatedMinutes = Math.round(isHours ? val * 60 : val);
    }
    return ' ';
  });

  // 4. Extract recurrence (every day / daily / every week / weekly / every month / monthly)
  text = text.replace(/\b(every\s+day|daily|every\s+week|weekly|every\s+month|monthly)\b/gi, (match) => {
    const lower = match.toLowerCase();
    if (lower.includes('day') || lower === 'daily') recurrence = 'daily';
    else if (lower.includes('week') || lower === 'weekly') recurrence = 'weekly';
    else if (lower.includes('month') || lower === 'monthly') recurrence = 'monthly';
    return ' ';
  });

  // 5. Extract relative dates: "in N days/hours/mins"
  text = text.replace(/\bin\s+(\d+)\s*(day|days|d|hour|hours|hr|hrs|h|min|mins|minute|minutes|m)\b/gi, (_, num, unit) => {
    const amount = parseInt(num, 10);
    const u = unit.toLowerCase();
    if (u.startsWith('d')) {
      targetDate.setDate(targetDate.getDate() + amount);
      hasExplicitDate = true;
    } else if (u.startsWith('h')) {
      targetDate.setHours(targetDate.getHours() + amount);
      hasExplicitDate = true;
      hasExplicitTime = true;
    } else {
      targetDate.setMinutes(targetDate.getMinutes() + amount);
      hasExplicitDate = true;
      hasExplicitTime = true;
    }
    return ' ';
  });

  // 6. Extract "today" / "tomorrow" / "tmr" / "tonight"
  text = text.replace(/\b(today|tomorrow|tmr|tonight)\b/gi, (match) => {
    const lower = match.toLowerCase();
    hasExplicitDate = true;
    if (lower === 'tomorrow' || lower === 'tmr') {
      targetDate.setDate(targetDate.getDate() + 1);
    } else if (lower === 'tonight') {
      targetDate.setHours(20, 0, 0, 0);
      hasExplicitTime = true;
    }
    return ' ';
  });

  // 7. Extract "next <weekday>"
  text = text.replace(
    /\bnext\s+(sunday|sun|monday|mon|tuesday|tue|tues|wednesday|wed|thursday|thu|thur|thurs|friday|fri|saturday|sat)\b/gi,
    (_, dayStr) => {
      const wantedDay = DAY_NAMES[dayStr.toLowerCase()];
      const currentDay = targetDate.getDay();
      let delta = (wantedDay - currentDay + 7) % 7;
      if (delta === 0) delta = 7;
      targetDate.setDate(targetDate.getDate() + delta);
      hasExplicitDate = true;
      return ' ';
    }
  );

  // 8. Extract explicit time: "at 5pm", "5:30pm", "14:30", "9am"
  text = text.replace(
    /(?:^|\s)(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/gi,
    (_, hourStr, minStr, meridiem) => {
      let hours = parseInt(hourStr, 10);
      const mins = minStr ? parseInt(minStr, 10) : 0;
      if (hours >= 1 && hours <= 12 && mins >= 0 && mins <= 59) {
        const isPm = meridiem.toLowerCase() === 'pm';
        if (isPm && hours !== 12) hours += 12;
        if (!isPm && hours === 12) hours = 0;
        targetDate.setHours(hours, mins, 0, 0);
        hasExplicitTime = true;
        return ' ';
      }
      return _;
    }
  );

  // 24-hour time e.g. "at 14:30" or "14:30"
  if (!hasExplicitTime) {
    text = text.replace(/(?:^|\s)(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/g, (_, hStr, mStr) => {
      targetDate.setHours(parseInt(hStr, 10), parseInt(mStr, 10), 0, 0);
      hasExplicitTime = true;
      return ' ';
    });
  }

  let dueDate = null;
  if (hasExplicitDate || hasExplicitTime) {
    if (hasExplicitDate && !hasExplicitTime) {
      // Default date-only tasks to 09:00 local time (or 18:00 if today after 9am)
      const isSameDay =
        targetDate.getFullYear() === referenceDate.getFullYear() &&
        targetDate.getMonth() === referenceDate.getMonth() &&
        targetDate.getDate() === referenceDate.getDate();
      if (isSameDay && referenceDate.getHours() >= 9) {
        targetDate.setHours(Math.min(23, referenceDate.getHours() + 2), 0, 0, 0);
      } else {
        targetDate.setHours(9, 0, 0, 0);
      }
    } else if (!hasExplicitDate && hasExplicitTime) {
      // If time already passed today, assume tomorrow
      if (targetDate.getTime() <= referenceDate.getTime()) {
        targetDate.setDate(targetDate.getDate() + 1);
      }
    }
    dueDate = targetDate.toISOString();
  }

  const cleanTitle = text.replace(/\s+/g, ' ').trim();
  const hasTokens = Boolean(
    dueDate || priority !== 'medium' || tags.length > 0 || estimatedMinutes || recurrence !== 'none'
  );

  return {
    title: cleanTitle || rawInput.trim(),
    dueDate,
    priority,
    tags,
    estimatedMinutes,
    recurrence,
    hasTokens,
  };
}
