import { Download, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const RESUME_URL = "/TusharMishra_CV_SDE.pdf";

/** Résumé button that opens an on-screen PDF preview instead of downloading. */
export function ResumePreview({ className = "" }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          Résumé <ExternalLink className="size-3.5" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="flex h-[92vh] w-[96vw] max-w-5xl flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4 pr-8">
          <div>
            <DialogTitle className="font-display text-lg">Tushar Mishra — Résumé</DialogTitle>
            <DialogDescription className="sr-only">Preview of the résumé PDF</DialogDescription>
          </div>
          <a className="button-secondary px-3 py-1.5 text-xs" href={RESUME_URL} download="TusharMishra_CV_SDE.pdf">
            Download <Download className="size-3.5" aria-hidden="true" />
          </a>
        </div>
        <iframe
          title="Tushar Mishra résumé"
          src={`${RESUME_URL}#view=FitH`}
          className="min-h-0 w-full flex-1 rounded-md border border-border bg-white"
        />
      </DialogContent>
    </Dialog>
  );
}
