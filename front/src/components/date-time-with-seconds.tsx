"use client";

import Tooltip from "@mui/material/Tooltip";
import { useDateTimeFormat } from "@/hooks/use-date-time-format/use-date-time-format";

// Data até os minutos; os segundos aparecem ao passar o mouse
export function DateTimeWithSeconds({ value }: { value: Date }) {
  const dateTime = useDateTimeFormat();
  const withSeconds = useDateTimeFormat("medium");

  return (
    <Tooltip title={withSeconds.format(value)}>
      <span>{dateTime.format(value)}</span>
    </Tooltip>
  );
}
