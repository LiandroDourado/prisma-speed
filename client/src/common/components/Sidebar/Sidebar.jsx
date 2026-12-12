import {useContext} from "react";
import {NavLink} from "react-router-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faChartLine, faListUl, faServer, faTableCellsLarge} from "@fortawesome/free-solid-svg-icons";
import {t} from "i18next";
import {ConfigContext} from "@/common/contexts/Config";
import "./styles.sass";

const Sidebar = () => {
    const [config] = useContext(ConfigContext);

    const days = Math.min(365, Math.max(1, parseInt(config?.retentionDays) || 365));
    const months = Math.round(days / 30.4);
    const items = [
        {to: "/", icon: faTableCellsLarge, label: t("shell.dashboard"), end: true},
        {to: "/statistics", icon: faChartLine, label: t("page.statistics")},
        {to: "/historico", icon: faListUl, label: t("shell.history")}
    ];
    if (!config?.viewMode) items.push({to: "/nodes", icon: faServer, label: t("header.servers")});

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <img className="sidebar-logo" src="/assets/img/logo192.png" alt=""/>
                Prisma Speed
            </div>
            <nav className="sidebar-nav">
                {items.map(item => (
                    <NavLink key={item.to} to={item.to} end={item.end}
                             className={({isActive}) => isActive ? "active" : ""}>
                        <FontAwesomeIcon icon={item.icon}/>{item.label}
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-foot">
                <b>{t("shell.retention_title", {count: months >= 1 ? months : 1, days})}</b>
                <span>{t("shell.retention_desc", {days})}</span>
                <div className="sidebar-bar"><i style={{width: `${Math.round(days / 365 * 100)}%`}}/></div>
            </div>
        </aside>
    );
};

export default Sidebar;
