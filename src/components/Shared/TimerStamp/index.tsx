import { Tooltip, Text } from "@mantine/core";
import dayjs from "dayjs";
import { translateComponent } from "@hooks/translate.hook";
export interface TimerStampProps {
  text?: string;
  color?: string;
  date: Date;
}

export const TimerStamp = (props: TimerStampProps) => {
  const translateSearch = (key: string, context?: { [key: string]: any }) => translateComponent(`timer_stamp.${key}`, { ...context });
  const { text, color } = props;
  let { date } = props;
  let tooText: string;
  const now = new Date();
  if (typeof date === "string") date = new Date(date);
  const difference = now.getTime() - date.getTime();
  const years = Math.floor(difference / 1000 / 60 / 60 / 24 / 365);
  const months = Math.floor(difference / 1000 / 60 / 60 / 24 / 31);
  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / 1000 / 60) % 60);
  const seconds = Math.floor((difference / 1000) % 60);
  if (years > 0) tooText = translateSearch("years", { years });
  else if (months > 0) tooText = translateSearch("months", { months });
  else if (days > 0) tooText = translateSearch("days", { days });
  else if (hours > 0) tooText = translateSearch("hours", { hours });
  else if (minutes > 0) tooText = translateSearch("minutes", { minutes });
  else tooText = translateSearch("seconds", { seconds });
  return (
    <Tooltip label={`${dayjs(date).format("DD-MM-YYYY HH:mm")}`}>
      <Text fz="md" component="span" c={color || "dimmed"}>
        {text}
        {tooText}
      </Text>
    </Tooltip>
  );
};

