import {FontAwesomeIcon as FaIcon} from "@fortawesome/react-fontawesome";
import "./styles.sass";

// Ícones ilustrados do Prisma Speed (public/assets/icons), no mesmo estilo do ícone principal.
// Cada nome do Font Awesome aponta para um arquivo; para trocar um ícone em todo o programa,
// basta trocar o arquivo correspondente.
const ILLUSTRATED = {
    "table-cells-large": "painel",
    "chart-line": "estatisticas",
    "list-ul": "historico",
    "server": "servidores",
    "gear": "configuracoes",
    "sun": "sol",
    "moon": "lua",
    "lock": "cadeado",
    "key": "cadeado",
    "arrow-down": "download",
    "arrow-up": "upload",
    "table-tennis-paddle-ball": "ping",
    "wave-square": "jitter",
    "clock-rotate-left": "ultimo-teste",
    "clock": "relogio",
    "stopwatch": "cronometro",
    "gauge": "medidor",
    "gauge-high": "medidor-alto",
    "triangle-exclamation": "alerta",
    "circle-exclamation": "erro",
    "circle-plus": "maximo",
    "circle-minus": "minimo",
    "info": "info",
    "pause": "pausar",
    "sliders": "provedor",
    "hard-drive": "armazenamento",
    "circle-nodes": "integracoes",
    "earth-europe": "idioma",
    "user-gear": "preferencias",
    "file-export": "exportar",
    "file-import": "importar",
    "trash-can": "lixeira",
    "database": "banco-de-dados",
    "calendar": "calendario"
};

// Ícones que só viram ilustração quando pedido (ex.: "retomar" no menu, mas não no botão "Testar agora")
const OPT_IN = {"play": "retomar"};

export const iconFile = (name) => `/assets/icons/${name}.svg`;

/**
 * Substitui o FontAwesomeIcon: mostra o ícone ilustrado quando existe e cai no
 * ícone simples do Font Awesome nos demais casos (setas de navegação, fechar, carregando...).
 * Use `plain` para forçar o ícone simples e `illustrated` para ativar os ícones opcionais.
 */
export const FontAwesomeIcon = ({icon, plain, illustrated, className, onClick, title, style, ...rest}) => {
    const name = icon?.iconName;
    const file = !plain && (ILLUSTRATED[name] || (illustrated && OPT_IN[name]));

    if (!file) return <FaIcon icon={icon} className={className} onClick={onClick} title={title} style={style} {...rest}/>;

    return (
        <img src={iconFile(file)} alt="" aria-hidden={title ? undefined : true} title={title}
             className={"prisma-icon" + (className ? " " + className : "")}
             onClick={onClick} style={style} draggable={false}/>
    );
};

export default FontAwesomeIcon;
