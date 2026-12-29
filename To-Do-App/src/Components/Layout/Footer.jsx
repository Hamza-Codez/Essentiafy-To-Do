import { ArrowUp } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer-gray-magenta mt-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-muted sm:flex-row sm:px-6">
        <p>
          Pioneered by{' '}
          <a
            href="https://discord.com/users/1260630616018386975"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink underline decoration-line underline-offset-4 transition hover:text-accent-soft hover:decoration-accent"
          >
            Hamza Ahmad
          </a>
        </p>

        <div className="flex items-center gap-4">
          <a
            href="https://www.facebook.com/profile.php?id=100050686890379&mibextid=ZbWKwL"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="task-action-btn inline-flex items-center justify-center p-1"
          >
            <img className="social-icon-img h-5 w-5" src="/Images/facebook.png" alt="Facebook" />
          </a>
          <a
            href="https://www.linkedin.com/in/m-hamza-ahmad-0030452b4"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="task-action-btn inline-flex items-center justify-center p-1"
          >
            <img className="social-icon-img h-5 w-5" src="/Images/linkedin.png" alt="LinkedIn" />
          </a>
          <a
            href="https://www.instagram.com/hamza_pixelcrusader?igsh=MmtnNHQ3dHp5Y202"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="task-action-btn inline-flex items-center justify-center p-1"
          >
            <img className="social-icon-img h-5 w-5" src="/Images/instagram.png" alt="Instagram" />
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="liquid-bar task-action-btn inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </button>
        </div>
      </div>
    </footer>
  );
}
