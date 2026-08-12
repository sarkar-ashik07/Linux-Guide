import { ButtonLink, Eyebrow } from '@/components/ui/Primitives';

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-16 sm:px-7">
      <Eyebrow>404</Eyebrow>
      <h1 className="mb-3 mt-2.5 font-mono text-[27px] font-bold tracking-tight">
        No such file or directory
      </h1>
      <p className="prose-lesson text-muted mb-6 max-w-[52ch] text-[1.05rem]">
        That page does not exist. If you followed a link to a lesson, it may have been renamed — the
        dashboard lists everything that is available.
      </p>
      <ButtonLink href="/">Back to dashboard</ButtonLink>
    </div>
  );
}
