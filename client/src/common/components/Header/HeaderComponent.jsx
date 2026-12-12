import "./styles.sass";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faCircleArrowUp, faDownload,
    faGaugeHigh,
    faGear,
    faLock,
    faClose,
    faPlay
} from "@fortawesome/free-solid-svg-icons";
import { useContext, useEffect, useState } from "react";
import DropdownComponent from "../Dropdown/DropdownComponent";
import { useAlert } from "@/common/contexts/Alert";
import { StatusContext } from "@/common/contexts/Status";
import { SpeedtestContext } from "@/common/contexts/Speedtests";
import { jsonRequest, postRequest } from "@/common/utils/RequestUtil";
import { updateInfo } from "@/common/components/Header/utils/infos";
import { t } from "i18next";
import { ConfigContext } from "@/common/contexts/Config";
import { NodeContext } from "@/common/contexts/Node";
import { WEB_URL } from "@/index";
import { Trans } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "@/common/components/ThemeToggle";
import AboutDialog from "@/common/components/AboutDialog";
import Tooltip from "@/common/components/Tooltip";

const HeaderComponent = () => {
    const findNode = useContext(NodeContext)[4];
    const currentNode = useContext(NodeContext)[2];
    const navigate = useNavigate();
    const location = useLocation();

    const alert = useAlert();
    const [icon, setIcon] = useState(faGear);
    const [status, updateStatus, setRunning] = useContext(StatusContext);
    const {updateTests} = useContext(SpeedtestContext);
    const [config, reloadConfig, checkConfig] = useContext(ConfigContext);
    const [updateAvailable, setUpdateAvailable] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [showAboutDialog, setShowAboutDialog] = useState(false);

    const switchDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
        setIcon(isDropdownOpen ? faGear : faClose);
    }

    const showDemoDialog = () => alert.openAlert(
        t("preview.title"),
        <Trans components={{ Link: <a href={WEB_URL + "/install"} target="_blank" /> }}>preview.description</Trans>,
        { buttonText: t("dialog.okay") }
    );

    const showPasswordDialog = async () => {
        const result = await alert.openInput(t("header.admin_login"), {
            placeholder: t("dialog.password.placeholder"),
            description: localStorage.getItem("password") ? <span className="icon-red">{t("dialog.password.wrong")}</span> : "",
            inputType: "password",
            buttonText: t("dialog.login")
        });
        
        if (result) {
            localStorage.setItem("password", result);
            reloadConfig();
            const newConfig = await checkConfig().catch(() => null);
            if (newConfig?.viewMode) {
                showPasswordDialog();
            }
        } else {
            localStorage.removeItem("password");
        }
    };

    const startSpeedtest = async () => {
        await updateStatus();
        if (status.paused) {
            alert.openAlert(t("failed"), t("header.paused"), { buttonText: t("dialog.okay") });
            return;
        }

        if (status.running) return;

        setRunning(true);
        postRequest("/speedtests/run").then(updateTests).then(updateStatus);
    }

    const openDownloadPage = () => window.open(WEB_URL + "/install", "_blank");

    useEffect(() => {
        if (Object.keys(config).length === 0) return;
        async function updateVersion() {
            const version = await jsonRequest("/info/version");

            if (version.remote.localeCompare(version.local, undefined, { numeric: true, sensitivity: 'base' }) === 1)
                setUpdateAvailable(version.remote);
        }

        // Prisma Speed não verifica atualizações do MySpeed original:
        // instalar a versão original apagaria a interface personalizada.
        void updateVersion;
    }, [config]);

    const getNodeName = () => currentNode === "0" ? t("header.title") : findNode(currentNode)?.name || t("header.title");

    if (location.pathname === "/nodes") return <></>;
    if (Object.keys(config).length === 0) return <></>;

    const titles = {"/": t("shell.dashboard"), "/statistics": t("page.statistics"), "/historico": t("shell.history")};
    const pageTitle = titles[location.pathname] || t("shell.dashboard");
    const statusText = status.running ? t("shell.status_running") : status.paused ? t("shell.status_paused") : t("shell.status_active");

    return (
        <header className="topbar">
            <AboutDialog open={showAboutDialog} onClose={() => setShowAboutDialog(false)}/>
            <div className="topbar-main">
                <div className="topbar-left">
                    <h1>{pageTitle}</h1>
                    <div className="topbar-sub">
                        <span className={"status-dot" + (status.running ? " running" : status.paused ? " paused" : "")}/>
                        <span>{statusText}</span>
                        <span className="topbar-sep">·</span>
                        {config.viewMode ? <span>{t("header.title")}</span> :
                            <span className="topbar-node" onClick={() => setShowAboutDialog(true)}>{getNodeName()}</span>}
                        {config.previewMode && <span className="demo-info" onClick={showDemoDialog}>{t("preview.info")}</span>}
                    </div>
                </div>

                <div className="topbar-right">
                    {updateAvailable ?
                        <Tooltip content={t("header.new_update")} position="bottom">
                            <FontAwesomeIcon icon={faCircleArrowUp} className="header-icon icon-orange update-icon"
                                             onClick={() => alert.openAlert(
                                                 t("header.new_update"),
                                                 updateInfo(updateAvailable),
                                                 { buttonText: t("dialog.okay") }
                                             )} />
                        </Tooltip> : <></>}

                    <ThemeToggle/>

                    {config.viewMode ?
                        <Tooltip content={t("header.admin_login")} position="bottom">
                            <button className="topbar-btn icon-only" onClick={showPasswordDialog} aria-label={t("header.admin_login")}>
                                <FontAwesomeIcon icon={faLock}/>
                            </button>
                        </Tooltip>
                    : <></>}

                    {config.previewMode ?
                        <Tooltip content={t("header.download")} position="bottom">
                            <button className="topbar-btn icon-only" onClick={openDownloadPage} aria-label={t("header.download")}>
                                <FontAwesomeIcon icon={faDownload}/>
                            </button>
                        </Tooltip>
                    : <></>}

                    <Tooltip content={t("dropdown.settings")} position="bottom">
                        <div id="open-header">
                            <button className="topbar-btn icon-only" onClick={switchDropdown} aria-label={t("dropdown.settings")}>
                                <FontAwesomeIcon icon={icon}/>
                            </button>
                        </div>
                    </Tooltip>

                    {!(status.paused || config.viewMode) ?
                        <button className={"topbar-btn primary" + (status.running ? " running" : "")} onClick={startSpeedtest}
                                disabled={status.running}>
                            <FontAwesomeIcon icon={status.running ? faGaugeHigh : faPlay}/>
                            <span>{status.running ? t("shell.testing") : t("shell.test_now")}</span>
                        </button>
                    : <></>}
                </div>
            </div>
            <DropdownComponent isOpen={isDropdownOpen} switchDropdown={switchDropdown} />
        </header>
    )
}

export default HeaderComponent;