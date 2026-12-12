import {useCallback, useContext, useEffect, useMemo, useState} from "react";
import {useNavigate} from "react-router-dom";
import {t} from "i18next";
import ChartWrapper from "@/common/components/ChartWrapper";
import {iconFile} from "@/common/components/Icon";
import {jsonRequest} from "@/common/utils/RequestUtil";
import {ThemeContext} from "@/common/contexts/Theme";
import {ConfigContext} from "@/common/contexts/Config";
import {StatusContext} from "@/common/contexts/Status";
import {SpeedtestContext} from "@/common/contexts/Speedtests";
import {PreferencesContext} from "@/common/contexts/Preferences";
import {convertSpeed, getSpeedUnit} from "@/common/utils/FormatUtil";
import {getLocale} from "@/i18n";
import "./styles.sass";

const RANGES = ["24h", "7d", "30d", "12m"];
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const withAlpha = (color, alpha) => {
    if (color.startsWith("#") && color.length === 7) {
        const a = Math.round(alpha * 255).toString(16).padStart(2, "0");
        return color + a;
    }
    return color;
};

const Dashboard = () => {
    const [isDarkMode] = useContext(ThemeContext);
    const [config] = useContext(ConfigContext);
    const [status] = useContext(StatusContext);
    const {speedtests} = useContext(SpeedtestContext);
    const [preferences] = useContext(PreferencesContext);
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [error, setError] = useState(false);
    const [range, setRange] = useState(() => {
        try { return localStorage.getItem("dashboardRange") || "30d"; } catch { return "30d"; }
    });
    const [metric, setMetric] = useState("download");

    const locale = getLocale();
    const unit = getSpeedUnit(preferences);
    const speed = useCallback((v) => v === null || v === undefined ? null : convertSpeed(v, preferences), [preferences]);
    const fmt = useCallback((v, digits = 1) => v === null || v === undefined ? "—"
        : Number(v).toLocaleString(locale, {maximumFractionDigits: digits}), [locale]);

    const load = useCallback(() => {
        jsonRequest("/speedtests/dashboard")
            .then(res => {
                if (!res || !res.series) throw new Error("invalid");
                setData(res);
                setError(false);
            })
            .catch(() => setError(true));
    }, []);

    useEffect(() => {
        if (Object.keys(config).length === 0) return;
        load();
    }, [config, load, speedtests]);

    useEffect(() => {
        if (!status.running) load();
    }, [status.running]);

    const selectRange = (r) => {
        setRange(r);
        try { localStorage.setItem("dashboardRange", r); } catch { /* sem armazenamento */ }
    };

    // Cores lidas das variáveis CSS para acompanhar o tema claro/escuro
    const colors = useMemo(() => ({
        down: cssVar("--down"), up: cssVar("--up"), ping: cssVar("--ping"),
        ok: cssVar("--ok"), warn: cssVar("--accent-warning"), bad: cssVar("--accent-danger"),
        muted: cssVar("--subtext"), text: cssVar("--white"), grid: cssVar("--chart-grid"),
        surface: cssVar("--surface"), border: cssVar("--border"),
        downSoft: cssVar("--down-soft")
    }), [isDarkMode]);

    const optimal = {
        download: parseFloat(config.download) || null,
        upload: parseFloat(config.upload) || null
    };

    const labelFor = useCallback((iso, r) => {
        const d = new Date(iso);
        if (r === "12m") return d.toLocaleDateString(locale, {month: "short", year: "2-digit"}).replace(". de ", "/").replace(" de ", "/").replace(".", "");
        if (r === "24h") return d.toLocaleTimeString(locale, {hour: "2-digit", minute: "2-digit"});
        if (r === "7d") return d.toLocaleDateString(locale, {weekday: "short", day: "2-digit"}) + " " + d.toLocaleTimeString(locale, {hour: "2-digit"}) + "h";
        return d.toLocaleDateString(locale, {day: "2-digit", month: "2-digit"});
    }, [locale]);

    const baseOptions = useCallback((suffix) => ({
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        spanGaps: true,
        interaction: {mode: "index", intersect: false},
        plugins: {
            legend: {display: false},
            tooltip: {
                backgroundColor: colors.surface, titleColor: colors.text, bodyColor: colors.text,
                borderColor: colors.border, borderWidth: 1, padding: 10,
                callbacks: {label: (c) => c.parsed.y === null ? null : ` ${c.dataset.label}: ${fmt(c.parsed.y)} ${suffix}`}
            }
        },
        scales: {
            x: {grid: {display: false}, ticks: {color: colors.muted, maxTicksLimit: 10, maxRotation: 0, autoSkip: true}, border: {display: false}},
            y: {grid: {color: colors.grid}, ticks: {color: colors.muted}, border: {display: false}, beginAtZero: true}
        }
    }), [colors, fmt]);

    const mainChart = useMemo(() => {
        if (!data) return null;
        const points = data.series[range] || [];
        const labels = points.map(p => labelFor(p.start, range));
        const datasets = [
            {label: t("latest.down"), data: points.map(p => speed(p.download)), borderColor: colors.down,
                backgroundColor: colors.downSoft, fill: true, tension: 0.35, borderWidth: 2.5,
                pointRadius: range === "12m" ? 3 : 0, pointBackgroundColor: colors.down},
            {label: t("latest.up"), data: points.map(p => speed(p.upload)), borderColor: colors.up,
                fill: false, tension: 0.35, borderWidth: 2.5, pointRadius: range === "12m" ? 3 : 0, pointBackgroundColor: colors.up}
        ];
        if (optimal.download) datasets.push({label: t("dashboard.contracted_down"), data: labels.map(() => speed(optimal.download)),
            borderColor: colors.muted, borderDash: [5, 5], borderWidth: 1.2, pointRadius: 0, fill: false});
        if (optimal.upload) datasets.push({label: t("dashboard.contracted_up"), data: labels.map(() => speed(optimal.upload)),
            borderColor: colors.muted, borderDash: [5, 5], borderWidth: 1.2, pointRadius: 0, fill: false});
        const options = baseOptions(unit);
        options.scales.y.title = {display: true, text: unit, color: colors.muted};
        return {data: {labels, datasets}, options};
    }, [data, range, colors, speed, unit, labelFor, baseOptions, config.download, config.upload]);

    const yearChart = useMemo(() => {
        if (!data) return null;
        const col = metric === "download" ? colors.down : colors.up;
        const min = metric === "download" ? "downloadMin" : "uploadMin";
        const max = metric === "download" ? "downloadMax" : "uploadMax";
        const options = baseOptions(unit);
        options.scales.y.title = {display: true, text: unit, color: colors.muted};
        options.scales.y2 = {position: "right", grid: {display: false}, ticks: {color: colors.ping}, border: {display: false},
            title: {display: true, text: t("dashboard.ping_axis"), color: colors.ping}, beginAtZero: true};
        options.plugins.tooltip.callbacks = {
            label: (c) => {
                if (c.raw === null || c.raw === undefined) return null;
                if (c.dataset.type === "line") return ` ${t("dashboard.avg_ping")}: ${fmt(c.parsed.y)} ms`;
                if (Array.isArray(c.raw)) return ` ${t("dashboard.min_max")}: ${fmt(c.raw[0])}–${fmt(c.raw[1])} ${unit}`;
                return ` ${t("dashboard.monthly_avg")}: ${fmt(c.parsed.y)} ${unit}`;
            }
        };
        return {
            data: {
                labels: data.months.map(m => labelFor(m.start, "12m")),
                datasets: [
                    {type: "bar", label: t("dashboard.min_max"), data: data.months.map(m => m[min] === null ? null : [speed(m[min]), speed(m[max])]),
                        backgroundColor: withAlpha(col, 0.18), borderRadius: 4, barPercentage: 0.75, grouped: false},
                    {type: "bar", label: t("dashboard.monthly_avg"), data: data.months.map(m => speed(m[metric])),
                        backgroundColor: col, borderRadius: 4, barPercentage: 0.38, grouped: false},
                    {type: "line", label: "Ping", data: data.months.map(m => m.ping), borderColor: colors.ping,
                        backgroundColor: colors.ping, yAxisID: "y2", pointRadius: 3, borderWidth: 2, tension: 0.3}
                ]
            },
            options
        };
    }, [data, metric, colors, speed, unit, labelFor, baseOptions, fmt]);

    const latencyChart = useMemo(() => {
        if (!data) return null;
        const points = data.series["30d"];
        const options = baseOptions("ms");
        options.scales.y.title = {display: true, text: "ms", color: colors.muted};
        return {
            data: {
                labels: points.map(p => labelFor(p.start, "30d")),
                datasets: [
                    {label: "Ping", data: points.map(p => p.ping), borderColor: colors.ping, borderWidth: 2, pointRadius: 0, tension: 0.3},
                    {label: "Jitter", data: points.map(p => p.jitter), borderColor: colors.muted, borderWidth: 1.5, pointRadius: 0, tension: 0.3}
                ]
            },
            options
        };
    }, [data, colors, labelFor, baseOptions]);

    const qualityChart = useMemo(() => {
        if (!data) return null;
        const q = data.quality;
        return {
            data: {labels: [t("dashboard.q_good"), t("dashboard.q_below"), t("dashboard.q_failed")],
                datasets: [{data: [q.good, q.below, q.failed], backgroundColor: [colors.ok, colors.warn, colors.bad], borderWidth: 0}]},
            options: {cutout: "78%", animation: false, responsive: true, maintainAspectRatio: false, plugins: {legend: {display: false}}}
        };
    }, [data, colors]);

    const sparkFor = useCallback((key, color) => ({
        data: {labels: data.sparkline.map((_, i) => i),
            datasets: [{data: data.sparkline.map(p => p[key]), borderColor: color, borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: false}]},
        options: {responsive: true, maintainAspectRatio: false, animation: false, spanGaps: true,
            plugins: {legend: {display: false}, tooltip: {enabled: false}}, scales: {x: {display: false}, y: {display: false}}}
    }), [data]);

    if (error) return (
        <div className="dashboard">
            <div className="dash-card dash-empty">
                <h2>{t("dashboard.unavailable_title")}</h2>
                <p>{t("dashboard.unavailable_desc")}</p>
                <button className="topbar-btn" onClick={() => navigate("/historico")}>{t("shell.history")}</button>
            </div>
        </div>
    );

    if (!data) return (
        <div className="dashboard">
            <div className="dash-grid kpis">{[0, 1, 2, 3].map(i => <div key={i} className="dash-card skeleton"/>)}</div>
            <div className="dash-card skeleton tall"/>
        </div>
    );

    if (data.total === 0) return (
        <div className="dashboard">
            <div className="dash-card dash-empty">
                <h2>{t("dashboard.empty_title")}</h2>
                <p>{t("dashboard.empty_desc")}</p>
            </div>
        </div>
    );

    const cur = data.current, prev = data.previous;
    const kpis = [
        {key: "download", icon: "download", label: t("latest.down"), color: colors.down, value: speed(cur.download), unit, higherIsBetter: true, prev: speed(prev.download), pct: true},
        {key: "upload", icon: "upload", label: t("latest.up"), color: colors.up, value: speed(cur.upload), unit, higherIsBetter: true, prev: speed(prev.upload), pct: true},
        {key: "ping", icon: "ping", label: t("latest.ping"), color: colors.ping, value: cur.ping, unit: "ms", higherIsBetter: false, prev: prev.ping},
        {key: "jitter", icon: "jitter", label: t("latest.jitter"), color: colors.muted, value: cur.jitter, unit: "ms", higherIsBetter: false, prev: prev.jitter}
    ];

    const deltaOf = (k) => {
        if (k.value === null || k.prev === null || k.prev === undefined || !k.prev) return null;
        const diff = k.value - k.prev;
        const better = k.higherIsBetter ? diff >= 0 : diff <= 0;
        const text = k.pct ? `${diff >= 0 ? "+" : "−"}${fmt(Math.abs(diff / k.prev * 100))}%` : `${diff >= 0 ? "+" : "−"}${fmt(Math.abs(diff))} ${k.unit}`;
        return {text, better, up: diff >= 0};
    };

    const q = data.quality;
    const qTotal = q.good + q.below + q.failed;
    const qPct = qTotal ? Math.round(q.good / qTotal * 100) : null;

    const heatValues = data.heatmap.flat().filter(v => v !== null);
    const hMin = heatValues.length ? Math.min(...heatValues) : 0;
    const hMax = heatValues.length ? Math.max(...heatValues) : 1;
    const heatColor = (v) => {
        if (v === null) return "var(--surface-2)";
        const tt = hMax === hMin ? 1 : (v - hMin) / (hMax - hMin);
        return tt < 0.5
            ? `color-mix(in srgb, var(--accent-danger) ${Math.round(100 - tt * 200)}%, var(--accent-warning))`
            : `color-mix(in srgb, var(--accent-warning) ${Math.round(200 - tt * 200)}%, var(--ok))`;
    };

    const rangeSubtitle = {"24h": t("dashboard.sub_24h"), "7d": t("dashboard.sub_7d"), "30d": t("dashboard.sub_30d"), "12m": t("dashboard.sub_12m")}[range];

    const statusOf = (test) => {
        if (test.error) return {cls: "bad", label: t("dashboard.q_failed_short")};
        if ((optimal.download && test.download < optimal.download * 0.8) || (optimal.upload && test.upload < optimal.upload * 0.8))
            return {cls: "warn", label: t("dashboard.q_below")};
        return {cls: "ok", label: t("dashboard.q_normal")};
    };

    return (
        <div className="dashboard">
            <section className="dash-grid kpis">
                {kpis.map(k => {
                    const d = deltaOf(k);
                    return (
                        <div className="dash-card kpi" key={k.key}>
                            <div className="kpi-label"><img className="kpi-icon" src={iconFile(k.icon)} alt=""/>{k.label} · {t("dashboard.avg_30d")}</div>
                            <div className="kpi-val">{fmt(k.value)}<small>{k.unit}</small></div>
                            {d ? <div className={"kpi-delta " + (d.better ? "good" : "bad")}>{d.up ? "▲" : "▼"} {d.text} <span>{t("dashboard.vs_prev")}</span></div>
                                : <div className="kpi-delta"><span>{t("dashboard.no_compare")}</span></div>}
                            <div className="kpi-spark"><ChartWrapper type="line" {...sparkFor(k.key, k.color)}/></div>
                        </div>
                    );
                })}
            </section>

            <section className="dash-grid row2">
                <div className="dash-card">
                    <div className="card-h">
                        <div><h2>{t("dashboard.speed_title")}</h2><p>{rangeSubtitle} · {t("dashboard.hover_hint")}</p></div>
                        <div className="seg">
                            {RANGES.map(r => <button key={r} className={range === r ? "on" : ""} onClick={() => selectRange(r)}>{t("dashboard.range_" + r)}</button>)}
                        </div>
                    </div>
                    <div className="legend">
                        <span><i style={{background: colors.down}}/>{t("latest.down")}</span>
                        <span><i style={{background: colors.up}}/>{t("latest.up")}</span>
                        {(optimal.download || optimal.upload) && <span><i className="dashed"/>{t("dashboard.contracted", {down: fmt(speed(optimal.download)), up: fmt(speed(optimal.upload)), unit})}</span>}
                    </div>
                    <div className="chart-box main"><ChartWrapper type="line" {...mainChart}/></div>
                </div>

                <div className="dash-card quality">
                    <div className="card-h"><div><h2>{t("dashboard.quality_title")}</h2><p>{t("dashboard.quality_sub")}</p></div></div>
                    <div className="ring">
                        <ChartWrapper type="doughnut" {...qualityChart}/>
                        <div className="ring-c"><div><b>{qPct === null ? "—" : qPct + "%"}</b><span>{t("dashboard.within_expected")}</span></div></div>
                    </div>
                    <div className="qlist">
                        <div><span>✓ {t("dashboard.q_good_desc")}</span><em style={{color: colors.ok}}>{q.good}</em></div>
                        <div><span>! {t("dashboard.q_below")}</span><em style={{color: colors.warn}}>{q.below}</em></div>
                        <div><span>✕ {t("dashboard.q_failed")}</span><em style={{color: colors.bad}}>{q.failed}</em></div>
                    </div>
                </div>
            </section>

            <section className="dash-card mt">
                <div className="card-h">
                    <div><h2>{t("dashboard.year_title")}</h2><p>{t("dashboard.year_sub")}</p></div>
                    <div className="seg">
                        <button className={metric === "download" ? "on" : ""} onClick={() => setMetric("download")}>{t("latest.down")}</button>
                        <button className={metric === "upload" ? "on" : ""} onClick={() => setMetric("upload")}>{t("latest.up")}</button>
                    </div>
                </div>
                <div className="chart-box year"><ChartWrapper type="bar" {...yearChart}/></div>
                <div className="months">
                    {data.months.map(m => (
                        <div key={m.start}>{labelFor(m.start, "12m")}<b>{m[metric] === null ? "—" : fmt(speed(m[metric]), 0)}</b></div>
                    ))}
                </div>
            </section>

            <section className="dash-grid row3">
                <div className="dash-card">
                    <div className="card-h"><div><h2>{t("dashboard.heat_title")}</h2><p>{t("dashboard.heat_sub")}</p></div></div>
                    <div className="heat">
                        <div/>
                        {Array.from({length: 24}, (_, h) => <div key={"h" + h} className="hl">{h % 3 === 0 ? h + "h" : ""}</div>)}
                        {WEEKDAYS.map((wd, di) => [
                            <div key={wd} className="lab">{t("dashboard.wd_" + wd)}</div>,
                            ...data.heatmap[di].map((v, h) => (
                                <div key={wd + h} className="cell" style={{background: heatColor(v)}}
                                     title={`${t("dashboard.wd_" + wd)} ${h}h: ${v === null ? t("dashboard.no_data") : fmt(speed(v)) + " " + unit}`}/>
                            ))
                        ])}
                    </div>
                    <div className="scale">{t("dashboard.slower")}<div className="g"/>{t("dashboard.faster")}</div>
                </div>
                <div className="dash-card">
                    <div className="card-h"><div><h2>{t("dashboard.latency_title")}</h2><p>{t("dashboard.latency_sub")}</p></div></div>
                    <div className="chart-box lat"><ChartWrapper type="line" {...latencyChart}/></div>
                </div>
            </section>

            <section className="dash-card mt">
                <div className="card-h">
                    <div><h2>{t("dashboard.recent_title")}</h2><p>{t("dashboard.recent_sub", {shown: data.recent.length, total: fmt(data.total, 0)})}</p></div>
                    <button className="topbar-btn" onClick={() => navigate("/historico")}>{t("dashboard.see_all")} →</button>
                </div>
                <div className="tablewrap">
                    <table>
                        <thead><tr>
                            <th>{t("dashboard.col_date")}</th><th>{t("dashboard.col_server")}</th>
                            <th className="num">{t("latest.down")}</th><th className="num">{t("latest.up")}</th>
                            <th className="num">{t("latest.ping")}</th><th className="num">{t("latest.jitter")}</th>
                            <th>{t("dashboard.col_type")}</th><th>{t("dashboard.col_status")}</th>
                        </tr></thead>
                        <tbody>
                        {data.recent.map(r => {
                            const st = statusOf(r);
                            const d = new Date(r.created);
                            return (
                                <tr key={r.id}>
                                    <td>{d.toLocaleDateString(locale)} {d.toLocaleTimeString(locale, {hour: "2-digit", minute: "2-digit"})}</td>
                                    <td>{r.serverName || "—"}</td>
                                    <td className="num">{r.error ? "—" : `${fmt(speed(r.download))} ${unit}`}</td>
                                    <td className="num">{r.error ? "—" : `${fmt(speed(r.upload))} ${unit}`}</td>
                                    <td className="num">{r.error ? "—" : `${fmt(r.ping, 0)} ms`}</td>
                                    <td className="num">{r.error || r.jitter === null ? "—" : `${fmt(r.jitter)} ms`}</td>
                                    <td>{r.type === "custom" ? t("dashboard.type_manual") : t("dashboard.type_auto")}</td>
                                    <td><span className={"pill " + st.cls}>{st.label}</span></td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
