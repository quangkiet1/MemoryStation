import type { FooterContent } from "@/types/trip";

import Container from "./Container";

type FooterProps = {
  siteName: string;
  dateRangeLabel: string;
  footer: FooterContent;
};

export default function Footer({ siteName, dateRangeLabel, footer }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <Container className="site-footer__content">
        <div className="site-footer__identity">
          <a className="site-footer__brand" href="#top">
            {siteName}
          </a>
          <p>{dateRangeLabel}</p>
        </div>

        <div className="site-footer__note">
          <p>{footer.note}</p>
          <p>© {currentYear}</p>
        </div>

        <a className="site-footer__back-to-top" href="#top">
          <span>{footer.backToTopLabel}</span>
          <span aria-hidden="true">↑</span>
        </a>
      </Container>
    </footer>
  );
}
