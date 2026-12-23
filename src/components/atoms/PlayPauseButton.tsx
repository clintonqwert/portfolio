import { Icon } from "@/components/atoms/Icons";
import { cn } from "@/lib/utils";

/**
 * The pause WCAG 2.2.2 asks of anything that moves on its own for more than
 * five seconds: the work cards' recording and their phone pans share it, so
 * every loop on the page is stopped the same way.
 *
 * An ink chip over the media, corner-placed by the caller. The accessible
 * name starts with the word on the button (Label in Name) and says what it
 * stops: "Pause the recording", "Play the scroll".
 */
export function PlayPauseButton({
  isPlaying,
  onToggle,
  what,
  className,
}: {
  isPlaying: boolean;
  onToggle: () => void;
  /** What moves, for the name: "recording", "scroll". */
  what: string;
  /** Placement only: the corner of the media it sits in. */
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${isPlaying ? "Pause" : "Play"} the ${what}`}
      className={cn("chip play-pause-button", className)}
    >
      <Icon name={isPlaying ? "pause" : "play"} size="xs" />
      {isPlaying ? "Pause" : "Play"}
    </button>
  );
}
