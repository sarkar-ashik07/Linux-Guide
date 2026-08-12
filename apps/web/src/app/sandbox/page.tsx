import type { Metadata } from 'next';
import { Terminal } from '@/components/terminal/Terminal';
import { Eyebrow } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Free terminal',
  description:
    'A simulated Linux Mint terminal in your browser. No objectives, no checking — explore a real filesystem layout and break things safely.',
  alternates: { canonical: '/sandbox' },
};

export default function SandboxPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-8 sm:px-7">
      <Eyebrow>Sandbox</Eyebrow>
      <h1 className="mb-2.5 mt-2.5 font-mono text-[27px] font-bold leading-tight tracking-tight">
        Free terminal
      </h1>
      <p className="prose-lesson text-muted mb-6 max-w-[52ch] text-lg italic">
        No objectives, no checking. Break things and see what happens.
      </p>

      <Terminal height="h-[28rem]" label="free" />

      <div className="prose-lesson text-fg mt-6 flex flex-col gap-4">
        <p>
          A simulated Linux Mint filesystem with a home directory,{' '}
          <code className="inline-code">/etc</code>, <code className="inline-code">/var/log</code>{' '}
          and a few things worth finding. Type <code className="inline-code">help</code> for the
          command list, or <code className="inline-code">tree</code> to see the layout.
        </p>
        <p className="border-accent text-muted border-l-2 py-1 pl-4 italic">
          Three things to try: <code className="inline-code">cat /var/log/auth.log</code> to find
          someone brute-forcing SSH, <code className="inline-code">find / -perm -4000 -type f</code>{' '}
          to list every setuid binary, and <code className="inline-code">cat /etc/shadow</code> to
          get told no — then the same command with <code className="inline-code">sudo</code>.
        </p>
      </div>
    </div>
  );
}
