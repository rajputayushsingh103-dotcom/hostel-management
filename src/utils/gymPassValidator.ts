// src/utils/gymPassValidator.ts

export interface GymShiftValidity {
  isValidNow: boolean;
  isEarly: boolean;
  isOver: boolean;
  shiftWindow: string;
  startTimeStr: string;
  endTimeStr: string;
  currentISTTimeStr: string;
  message: string;
}

export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return -1;
  const match = timeStr.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3] ? match[3].toUpperCase() : null;

  if (ampm) {
    hours = hours % 12;
    if (ampm === 'PM') hours += 12;
  }
  return hours * 60 + minutes;
}

export function getCurrentLucknowISTMinutes(): {
  totalMinutes: number;
  time12Str: string;
  hour24: number;
  minute: number;
} {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: 'numeric',
    minute: 'numeric'
  });
  const parts = formatter.formatToParts(now);
  let hour24 = 0;
  let minute = 0;
  parts.forEach((p) => {
    if (p.type === 'hour') hour24 = parseInt(p.value, 10);
    if (p.type === 'minute') minute = parseInt(p.value, 10);
  });
  const totalMinutes = hour24 * 60 + minute;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const ampm = hour24 >= 12 ? 'PM' : 'AM';
  const time12Str = `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${ampm}`;

  return { totalMinutes, time12Str, hour24, minute };
}

export function checkGymPassShiftValidity(rawShift: string | undefined): GymShiftValidity {
  const currentIST = getCurrentLucknowISTMinutes();
  const shift = (rawShift || '').trim();

  // If no shift window is configured
  if (!shift || !shift.includes('-')) {
    return {
      isValidNow: true,
      isEarly: false,
      isOver: false,
      shiftWindow: shift || 'Standard Gym Hours',
      startTimeStr: '',
      endTimeStr: '',
      currentISTTimeStr: currentIST.time12Str,
      message: `✅ Gym pass active for ${shift || 'assigned hours'}.`
    };
  }

  const [startPart, endPart] = shift.split('-');
  const startTimeStr = startPart.trim();
  const endTimeStr = endPart.trim();

  const startMins = parseTimeToMinutes(startTimeStr);
  const endMins = parseTimeToMinutes(endTimeStr);

  if (startMins === -1 || endMins === -1) {
    return {
      isValidNow: true,
      isEarly: false,
      isOver: false,
      shiftWindow: shift,
      startTimeStr,
      endTimeStr,
      currentISTTimeStr: currentIST.time12Str,
      message: `✅ Gym pass active for ${shift}.`
    };
  }

  let isValid = false;
  let isEarly = false;
  let isOver = false;

  if (endMins >= startMins) {
    // Normal day shift (e.g. 05:00 PM to 07:00 PM)
    if (currentIST.totalMinutes < startMins) {
      isEarly = true;
    } else if (currentIST.totalMinutes > endMins) {
      isOver = true;
    } else {
      isValid = true;
    }
  } else {
    // Overnight shift (e.g. 10:00 PM to 02:00 AM)
    if (currentIST.totalMinutes >= startMins || currentIST.totalMinutes <= endMins) {
      isValid = true;
    } else {
      isEarly = currentIST.totalMinutes < startMins && currentIST.totalMinutes > endMins;
      isOver = !isEarly;
    }
  }

  if (isValid) {
    return {
      isValidNow: true,
      isEarly: false,
      isOver: false,
      shiftWindow: `${startTimeStr} - ${endTimeStr}`,
      startTimeStr,
      endTimeStr,
      currentISTTimeStr: currentIST.time12Str,
      message: `✅ ACTIVE GYM SHIFT: Current time (${currentIST.time12Str}) is inside authorized gym window (${startTimeStr} - ${endTimeStr}). Gate movement allowed.`
    };
  }

  if (isEarly) {
    return {
      isValidNow: false,
      isEarly: true,
      isOver: false,
      shiftWindow: `${startTimeStr} - ${endTimeStr}`,
      startTimeStr,
      endTimeStr,
      currentISTTimeStr: currentIST.time12Str,
      message: `⛔ INVALID GYM PASS (Too Early)! Abhi time ${currentIST.time12Str} hua hai. Student ka gym shift ${startTimeStr} se shuru hoga. Shift time se pehle exit invalid hai.`
    };
  }

  return {
    isValidNow: false,
    isEarly: false,
    isOver: true,
    shiftWindow: `${startTimeStr} - ${endTimeStr}`,
    startTimeStr,
    endTimeStr,
    currentISTTimeStr: currentIST.time12Str,
    message: `⛔ INVALID GYM PASS (Shift Expired)! Abhi time ${currentIST.time12Str} ho chuka hai. Student ka gym shift ${endTimeStr} par khatam ho chuka hai. Selected time ke baad ye pass invalid hai.`
  };
}
