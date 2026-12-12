import { Dialog, DialogHeader, DialogBody } from "@/common/contexts/Dialog";
import "./styles.sass";
import React, { useEffect, useState } from "react";
import { t } from "i18next";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { jsonRequest } from "@/common/utils/RequestUtil";
import { PROJECT_URL } from "@/index";

export const AboutDialog = ({ open, onClose }) => {
  const [version, setVersion] = useState("");

  useEffect(() => {
    if (!open) return;
    jsonRequest("/info/version").then((data) => setVersion(data.local));
  }, [open]);

  // Prisma Speed é baseado no MySpeed (licença MIT): mantém o link e o crédito ao projeto original
  const links = [
    { icon: faGithub, label: t("about.original_project"), url: PROJECT_URL },
  ];

  return (
    <Dialog open={open} onClose={onClose} className="about-dialog">
      {({ close }) => (
        <>
          <DialogHeader onClose={close}>
            <span className="about-title">
              <img src="/assets/img/logo192.png" alt="Prisma Speed" />
              <span>{t("about.title")}</span>
              {version && <span className="about-version">v{version}</span>}
            </span>
          </DialogHeader>
          <DialogBody>
            <div className="about-content">
              <p className="about-description">{t("about.description")}</p>

              <div className="about-links">
                {links.map((link, index) => (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-link"
                  >
                    <FontAwesomeIcon icon={link.icon} />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>

              <div className="about-footer">
                <span>{t("about.based_on")}</span>
                <FontAwesomeIcon icon={faHeart} />
                <span>{t("about.by")}</span>
                <a
                  href="https://github.com/gnmyt"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GNMYT
                </a>
              </div>
            </div>
          </DialogBody>
        </>
      )}
    </Dialog>
  );
};
