import { ReactMediaRecorder } from "react-media-recorder";
import { Mic, Square } from "lucide-react";

export default function VoiceRecorder({ onStop }) {

  return (
    <ReactMediaRecorder
      audio
      onStop={(blobUrl, blob) =>
        onStop(blobUrl, blob)
      }

      render={({ status,
        startRecording,
        stopRecording }) => (

        <div>

          {status !== "recording" ? (

            <button
              onClick={startRecording}
              className="p-2 bg-zinc-800 rounded-full"
            >
              <Mic/>
            </button>

          ) : (

            <button
              onClick={stopRecording}
              className="p-2 bg-red-600 rounded-full"
            >
              <Square/>
            </button>

          )}

        </div>
      )}
    />
  );
}