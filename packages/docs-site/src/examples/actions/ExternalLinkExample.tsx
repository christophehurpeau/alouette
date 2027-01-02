import { ExternalLink, IconButton } from "alouette";
import { GithubLogoRegularIcon } from "alouette-icons/phosphor-icons/GithubLogo";
import type { ReactNode } from "react";

export function ExternalLinkExample(): ReactNode {
  return (
    <ExternalLink
      as={IconButton}
      href="https://github.com/christophehurpeau/alouette"
      openLinkBehavior={{ native: "webBrowser", web: "targetBlank" }}
      icon={<GithubLogoRegularIcon />}
      aria-label="Open the repository on GitHub"
    />
  );
}
