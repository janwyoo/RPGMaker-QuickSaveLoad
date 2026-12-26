//=============================================================================
// QuickSaveLoad.js  v1.6.0
//=============================================================================
/*:
 * @target MV MZ
 * @plugindesc 快捷存档/读档/菜单/物品 + 战斗一键胜利 + 地图事件叠加层：按热键随时操作（MV / MZ 通用）。
 * @author 游戏解析
 *
 * @param SaveKey
 * @text 存档热键
 * @desc 打开存档界面的按键。可填 F1~F12、A~Z、0~9，或直接填键码数字。默认 F6。
 * @default F6
 *
 * @param LoadKey
 * @text 读档热键
 * @desc 打开读档界面的按键。默认 F7。
 * @default F7
 *
 * @param MenuKey
 * @text 菜单热键
 * @desc 打开主菜单的按键。默认 F1（不用 F3：引擎用 F3 切换画面拉伸）。
 * @default F1
 *
 * @param ItemKey
 * @text 物品热键
 * @desc 直接打开物品界面的按键。默认 F10（不用 F4：引擎用 F4 切换全屏）。
 * @default F10
 *
 * @param VictoryKey
 * @text 胜利热键
 * @desc 战斗中按一下直接判定战斗胜利的按键。默认 F11。
 * @default F11
 *
 * @param MapKey
 * @text 地图热键
 * @desc 开关地图叠加层（显示当前地图和事件标记，可拖动、缩放）的按键。默认 M。
 * @default M
 *
 * @param MapOpacity
 * @text 地图透明度
 * @type number
 * @min 0.2
 * @max 1
 * @decimals 2
 * @desc 地图底图不透明度的初始值，0.2~1，默认 1（完全不透明，只影响背景网格和不可通行底色）。游戏里仍可用 [ ] 键或 Shift+滚轮临时调节（会记住）。
 * @default 1
 *
 * @param AllowSaveInBattle
 * @text 战斗中允许存档
 * @type boolean
 * @on 允许
 * @off 不允许
 * @desc 战斗中存档不安全（读档后战斗状态会丢失），默认不允许。
 * @default false
 *
 * @param AllowLoadOnTitle
 * @text 标题画面允许读档
 * @type boolean
 * @on 允许
 * @off 不允许
 * @default true
 *
 * @param ShowToast
 * @text 显示提示
 * @type boolean
 * @desc 无法打开时在屏幕左上角显示一条提示。
 * @default true
 *
 * @help
 * 默认热键（均可在插件参数里改）：
 *   F6  打开存档界面（地图上任何时候都能存，包括游戏禁止存档的地方）
 *   F7  打开读档界面（地图 / 战斗 / 标题画面均可）
 *   F1  打开主菜单（地图上，即使游戏禁止打开菜单也能开）
 *   F10 直接打开物品界面（地图上）
 *   F11 一键胜利（只在战斗中有效，走正常胜利流程：胜利音乐、经验/金钱/掉落、
 *       事件里的「胜利」分支）
 *   M   开/关 MTool 风格地图叠加层（只在地图上）：在画面左上角显示半透明网格地图，
 *       深藏青色=无法通行及单向/薄墙边线，绿色方块=你（玩家），浅灰圆标(带事件ID)=事件，
 *       橙色方块=可能的隐藏路径，紫圈浅灰圆标(带事件ID)=传送点。
 *       左下角显示 Pos: X,Y 坐标与「传送点列表」按钮（点击可列出并定位本图所有传送点）；
 *       右下角显示图例与格子「大小」滑块（6px~36px，默认 16px，也会记住）。
 *       鼠标悬停高亮白框；点击事件圆标查看详情；地图超出画面时可按住拖动平移；
 *       滚轮调整格子大小，[ ] 键或 Shift+滚轮调整网格底色透明度。
 *       叠加层空白区域点击穿透到游戏，控件区域拦截点击。进入战斗/菜单自动隐藏。
 *
 * 参数 MapOpacity 只是透明度的初始值（0.2~1）。
 *
 * 不要用这些键：F2（帧率）、F3（拉伸）、F4（全屏）、F5（刷新）、
 * F8（开发者工具）、F9（调试菜单）、F12。
 *
 * 注意：在事件进行中存档或开菜单，读档/返回后可能出现事件卡住等情况，
 * 建议尽量在事件间隙操作，并保留多个存档位。
 */
(function() {
    'use strict';

    var PLUGIN_NAME = 'QuickSaveLoad';
    var params = PluginManager.parameters(PLUGIN_NAME);

    function toBool(v, def) {
        if (v === undefined || v === null || v === '') return def;
        return String(v).trim().toLowerCase() === 'true';
    }

    function parseKey(v, def) {
        var s = String(v === undefined || v === null || v === '' ? def : v).trim().toUpperCase();
        var m = /^F(\d{1,2})$/.exec(s);
        if (m) {
            var n = parseInt(m[1], 10);
            if (n >= 1 && n <= 12) return 111 + n;
        }
        if (/^[A-Z]$/.test(s)) return s.charCodeAt(0);
        if (/^[0-9]$/.test(s)) return s.charCodeAt(0);
        if (/^\d+$/.test(s)) return parseInt(s, 10);
        return parseKey(def, def);
    }

    function parseOpacity(v, def) {
        var n = parseFloat(v);
        if (!isFinite(n)) n = def;
        return Math.max(0.2, Math.min(1, n));
    }

    var cfg = {
        saveKey: parseKey(params['SaveKey'], 'F6'),
        loadKey: parseKey(params['LoadKey'], 'F7'),
        menuKey: parseKey(params['MenuKey'], 'F1'),
        itemKey: parseKey(params['ItemKey'], 'F10'),
        victoryKey: parseKey(params['VictoryKey'], 'F11'),
        mapKey: parseKey(params['MapKey'], 'M'),
        mapOpacity: parseOpacity(params['MapOpacity'], 1),
        saveInBattle: toBool(params['AllowSaveInBattle'], false),
        loadOnTitle: toBool(params['AllowLoadOnTitle'], true),
        toast: toBool(params['ShowToast'], true)
    };
    // F2 帧率、F3 拉伸、F4 全屏、F5 刷新、F8 开发者工具、F9 调试菜单、F12
    var reserved = { 113: 'F2 帧率显示', 114: 'F3 画面拉伸', 115: 'F4 全屏',
                     116: 'F5 刷新', 119: 'F8 开发者工具', 120: 'F9 调试菜单', 123: 'F12' };
    var allKeys = [cfg.saveKey, cfg.loadKey, cfg.menuKey, cfg.itemKey, cfg.victoryKey, cfg.mapKey];
    allKeys.forEach(function(code, i) {
        if (reserved[code]) {
            console.warn('[QuickSaveLoad] 热键与引擎功能冲突（' + reserved[code] + '），建议更换。');
        }
        if (allKeys.indexOf(code) !== i) {
            console.warn('[QuickSaveLoad] 有两个热键设成了同一个键（键码 ' + code + '），后面的功能不会触发。');
        }
    });
    // 引擎默认操作键（方向键、Z/Enter/Space、X/Esc、Shift、Tab、Q/W 等）不要拿来当地图键
    if (typeof Input !== 'undefined' && Input.keyMapper && Input.keyMapper[cfg.mapKey]) {
        console.warn('[QuickSaveLoad] 地图热键与游戏操作键冲突（' + Input.keyMapper[cfg.mapKey] + '），建议更换。');
    }

    var QSL = window.QuickSaveLoad = {
        version: '1.6.0', config: cfg, forcing: false, forcingMenu: false,
        opened: null, openedBy: null, pending: false
    };

    //-------------------------------------------------------------------------
    // 把热键登记进 Input.keyMapper（用独立名字，不覆盖已有映射）
    //-------------------------------------------------------------------------
    if (typeof Input !== 'undefined' && Input.keyMapper) {
        if (!Input.keyMapper[cfg.saveKey]) Input.keyMapper[cfg.saveKey] = 'qslSave';
        if (!Input.keyMapper[cfg.loadKey]) Input.keyMapper[cfg.loadKey] = 'qslLoad';
        if (!Input.keyMapper[cfg.menuKey]) Input.keyMapper[cfg.menuKey] = 'qslMenu';
        if (!Input.keyMapper[cfg.itemKey]) Input.keyMapper[cfg.itemKey] = 'qslItem';
        if (!Input.keyMapper[cfg.victoryKey]) Input.keyMapper[cfg.victoryKey] = 'qslVictory';
    }

    //-------------------------------------------------------------------------
    // 简易提示
    //-------------------------------------------------------------------------
    var toastEl = null, toastTimer = null;
    function toast(text) {
        if (!cfg.toast) return;
        try {
            if (!toastEl) {
                toastEl = document.createElement('div');
                toastEl.style.cssText = 'position:fixed;left:12px;top:12px;z-index:99999;' +
                    'padding:6px 14px;background:rgba(0,0,0,0.75);color:#fff;font:16px sans-serif;' +
                    'border-radius:6px;pointer-events:none;display:none;';
                document.body.appendChild(toastEl);
            }
            toastEl.textContent = '[快捷键] ' + text;
            toastEl.style.display = 'block';
            clearTimeout(toastTimer);
            toastTimer = setTimeout(function() { toastEl.style.display = 'none'; }, 2000);
        } catch (e) { /* ignore */ }
    }

    function buzzer() {
        try { SoundManager.playBuzzer(); } catch (e) { /* ignore */ }
    }

    //-------------------------------------------------------------------------
    // 打开我们拉起的界面时，临时视为“可存档 / 可开菜单”
    //-------------------------------------------------------------------------
    var _isSaveEnabled = Game_System.prototype.isSaveEnabled;
    Game_System.prototype.isSaveEnabled = function() {
        if (QSL.forcing) return true;
        return _isSaveEnabled.apply(this, arguments);
    };

    var _isMenuEnabled = Game_System.prototype.isMenuEnabled;
    Game_System.prototype.isMenuEnabled = function() {
        if (QSL.forcingMenu) return true;
        return _isMenuEnabled.apply(this, arguments);
    };

    var _terminate = Scene_Base.prototype.terminate;
    Scene_Base.prototype.terminate = function() {
        _terminate.apply(this, arguments);
        if (QSL.opened === this) {
            QSL.opened = null;
            QSL.openedBy = null;
            QSL.forcing = false;
            QSL.forcingMenu = false;
        }
    };

    var _smPush = SceneManager.push;
    SceneManager.push = function(sceneClass) {
        _smPush.apply(this, arguments);
        if (QSL.pending && this._nextScene) {
            QSL.opened = this._nextScene;
            QSL.pending = false;
        }
    };

    var _smGoto = SceneManager.goto;
    SceneManager.goto = function(sceneClass) {
        _smGoto.apply(this, arguments);
        if (QSL.pending && this._nextScene) {
            QSL.opened = this._nextScene;
            QSL.pending = false;
        }
    };

    //-------------------------------------------------------------------------
    // 打开界面
    //-------------------------------------------------------------------------
    function sceneIs(scene, ctor) {
        return typeof ctor !== 'undefined' && scene instanceof ctor;
    }

    function sceneBusy(scene) {
        try {
            if (SceneManager.isSceneChanging && SceneManager.isSceneChanging()) return true;
            if (scene && scene.isBusy && scene.isBusy()) return true;
        } catch (e) { /* ignore */ }
        return false;
    }

    function inGame() {
        return typeof $gameMap !== 'undefined' && $gameMap && $gameMap.mapId && $gameMap.mapId() > 0 &&
            typeof $gameParty !== 'undefined' && $gameParty && $gameSystem;
    }

    function canLeaveMap(scene) {
        if (!sceneIs(scene, Scene_Map)) {
            toast('只能在地图上使用');
            buzzer();
            return false;
        }
        if (!inGame()) { toast('当前没有进行中的游戏'); buzzer(); return false; }
        if (sceneBusy(scene)) return false;
        if ($gamePlayer && $gamePlayer.isTransferring && $gamePlayer.isTransferring()) {
            toast('场所移动中，稍后再试'); buzzer(); return false;
        }
        return true;
    }

    function afterLeaveMap(scene) {
        if ($gameTemp && $gameTemp.clearDestination) $gameTemp.clearDestination();
        scene.menuCalling = false;
    }

    QSL.closeIf = function(kind) {
        var scene = SceneManager._scene;
        if (QSL.opened && scene === QSL.opened && QSL.openedBy === kind) return QSL.close();
        return null;
    };

    QSL.openSave = function() {
        var scene = SceneManager._scene;
        if (!scene) return false;
        var closed = QSL.closeIf('save');
        if (closed !== null) return closed;
        if (sceneIs(scene, Scene_File)) return false;
        var onMap = sceneIs(scene, Scene_Map);
        var onBattle = typeof Scene_Battle !== 'undefined' && sceneIs(scene, Scene_Battle);
        if (!(onMap || (onBattle && cfg.saveInBattle))) {
            toast(onBattle ? '战斗中不能存档' : '只能在地图上存档');
            buzzer();
            return false;
        }
        if (!inGame()) { toast('当前没有进行中的游戏'); buzzer(); return false; }
        if (sceneBusy(scene)) return false;
        if ($gamePlayer && $gamePlayer.isTransferring && $gamePlayer.isTransferring()) {
            toast('场所移动中，稍后再试'); buzzer(); return false;
        }
        try {
            QSL.forcing = true;
            SoundManager.playOk();
            QSL.pending = true;
            QSL.openedBy = 'save';
            SceneManager.push(Scene_Save);
            if (onMap) afterLeaveMap(scene);
            return true;
        } catch (e) {
            QSL.forcing = false; QSL.pending = false;
            console.error('[QuickSaveLoad] 打开存档界面失败', e);
            toast('打开存档界面失败');
            return false;
        }
    };

    QSL.openLoad = function() {
        var scene = SceneManager._scene;
        if (!scene) return false;
        var closed = QSL.closeIf('load');
        if (closed !== null) return closed;
        if (sceneIs(scene, Scene_File)) return false;
        var ok = sceneIs(scene, Scene_Map) ||
            (typeof Scene_Battle !== 'undefined' && sceneIs(scene, Scene_Battle)) ||
            (typeof Scene_Gameover !== 'undefined' && sceneIs(scene, Scene_Gameover)) ||
            (cfg.loadOnTitle && typeof Scene_Title !== 'undefined' && sceneIs(scene, Scene_Title));
        if (!ok) { toast('此界面不能读档'); buzzer(); return false; }
        if (sceneBusy(scene)) return false;
        try {
            SoundManager.playOk();
            QSL.pending = true;
            QSL.openedBy = 'load';
            SceneManager.push(Scene_Load);
            return true;
        } catch (e) {
            QSL.pending = false;
            console.error('[QuickSaveLoad] 打开读档界面失败', e);
            toast('打开读档界面失败');
            return false;
        }
    };

    QSL.openMenu = function() {
        var scene = SceneManager._scene;
        if (!scene) return false;
        var closed = QSL.closeIf('menu');
        if (closed !== null) return closed;
        if (typeof Scene_Menu !== 'undefined' && sceneIs(scene, Scene_Menu)) return false;
        if (!canLeaveMap(scene)) return false;
        try {
            QSL.forcingMenu = true;
            QSL.pending = true;
            QSL.openedBy = 'menu';
            if (typeof scene.callMenu === 'function') {
                scene.callMenu();
            } else if (typeof Scene_Menu !== 'undefined') {
                SoundManager.playOk();
                SceneManager.push(Scene_Menu);
                afterLeaveMap(scene);
            } else {
                QSL.forcingMenu = false; QSL.pending = false;
                toast('这个游戏没有主菜单'); buzzer();
                return false;
            }
            return true;
        } catch (e) {
            QSL.forcingMenu = false; QSL.pending = false;
            console.error('[QuickSaveLoad] 打开菜单失败', e);
            toast('打开菜单失败');
            return false;
        }
    };

    QSL.openItem = function() {
        var scene = SceneManager._scene;
        if (!scene) return false;
        var closed = QSL.closeIf('item');
        if (closed !== null) return closed;
        if (typeof Scene_Item !== 'undefined' && sceneIs(scene, Scene_Item)) {
            // 不是由本插件打开的物品界面（例如从菜单点进去的），再按热键就直接退回上一层
            return QSL.closeAny();
        }
        if (typeof Scene_Item === 'undefined') { toast('这个游戏没有物品界面'); buzzer(); return false; }
        if (!canLeaveMap(scene)) return false;
        try {
            QSL.forcingMenu = true;
            SoundManager.playOk();
            QSL.pending = true;
            QSL.openedBy = 'item';
            SceneManager.push(Scene_Item);
            afterLeaveMap(scene);
            return true;
        } catch (e) {
            QSL.forcingMenu = false; QSL.pending = false;
            console.error('[QuickSaveLoad] 打开物品界面失败', e);
            toast('打开物品界面失败');
            return false;
        }
    };

    //-------------------------------------------------------------------------
    // 一键胜利（只在战斗中）
    //-------------------------------------------------------------------------
    QSL.winBattle = function() {
        try {
            var scene = SceneManager._scene;
            if (!scene || typeof Scene_Battle === 'undefined' || !sceneIs(scene, Scene_Battle)) {
                toast('只能在战斗中使用');
                buzzer();
                return false;
            }
            if (typeof BattleManager === 'undefined' || !BattleManager ||
                typeof BattleManager.processVictory !== 'function') {
                toast('这个游戏不支持一键胜利');
                buzzer();
                return false;
            }
            // 场景正在切换（战斗开场/结束淡入淡出等）时跳过
            if (SceneManager.isSceneChanging && SceneManager.isSceneChanging()) return false;
            // _phase 为空/undefined：战斗还没开始或已结束；'battleEnd'：已在结束流程中
            var phase = BattleManager._phase;
            if (!phase || phase === 'battleEnd') return false;
            BattleManager.processVictory();
            toast('胜利');
            return true;
        } catch (e) {
            console.error('[QuickSaveLoad] 一键胜利失败', e);
            toast('一键胜利失败');
            return false;
        }
    };

    QSL.close = function() {
        var scene = SceneManager._scene;
        if (!QSL.opened || scene !== QSL.opened) return false;
        if (sceneBusy(scene)) return false;
        if (scene._qslSaving || scene._savingBusy) return false;
        SoundManager.playCancel();
        SceneManager.pop();
        return true;
    };

    QSL.closeAny = function() {
        var scene = SceneManager._scene;
        if (!scene || sceneBusy(scene)) return false;
        if (scene._qslSaving || scene._savingBusy) return false;
        SoundManager.playCancel();
        SceneManager.pop();
        return true;
    };

    //-------------------------------------------------------------------------
    // 地图叠加层（MTool 风格，按 MapKey 开关）
    // 网格 + 不可通行方块 + 单向/薄墙边线 + 玩家绿块 + 事件圆标(带ID) + 传送点紫圈 + 底部图例/滑块
    // 用 DOM 覆盖在游戏画面上，空白区域点击穿透，MV / MZ 通用。
    //-------------------------------------------------------------------------
    var MAPV = {
        on: false, shown: false, root: null, win: null, dragBar: null, hdrTitle: null, canvas: null, ctx: null, info: null,
        bl: null, posEl: null, tpBtn: null, tpPanel: null, bar: null, slider: null, sizeEl: null,
        base: null, frame: 0, dirty: true, sel: null, selIds: '', selIdx: 0,
        lay: null, layKey: '', infoText: '', downIn: false, events: [],
        ox: 0, oy: 0, winPos: null, winCur: { x: 8, y: 8 }, drag: null, suppress: false, centerPlayer: true,
        hover: null, tpOpen: false, tpSig: '', lastPosText: '', lastTitle: ''
    };
    var OPACITY_KEY = 'QuickSaveLoad.mapOpacity_v2';
    var SIZE_KEY = 'QuickSaveLoad.mapTileSize';
    var WINPOS_KEY = 'QuickSaveLoad.mapWinPos';
    var SMIN = 6, SMAX = 36, SDEF = 16, BAR_H = 22;

    function loadOpacity() {
        try {
            var v = window.localStorage.getItem(OPACITY_KEY);
            if (v !== null && v !== '') return parseOpacity(v, 1);
        } catch (e) { /* ignore */ }
        return 1;
    }
    function loadTileSize() {
        try {
            var v = parseInt(window.localStorage.getItem(SIZE_KEY), 10);
            if (isFinite(v)) return Math.max(SMIN, Math.min(SMAX, v));
        } catch (e) { /* ignore */ }
        return SDEF;
    }
    function loadWinPos() {
        try {
            var o = JSON.parse(window.localStorage.getItem(WINPOS_KEY));
            if (o && isFinite(o.x) && isFinite(o.y)) return { x: +o.x, y: +o.y };
        } catch (e) { /* ignore */ }
        return null;
    }
    function saveItem(k, v) {
        try {
            if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v);
        } catch (e) { /* ignore */ }
    }
    MAPV.opacity = loadOpacity();
    MAPV.tileSize = loadTileSize();
    MAPV.winPos = loadWinPos();

    // MTool 风格不透明高对比度配色（与 MTool 实机配色对齐）
    var COL_BG_TINT = '#147f9e';
    var COL_GRID    = 'rgba(255, 255, 255, 0.22)';
    var COL_BLOCK   = '#142544';
    var COL_WALL    = '#0d1e3b';
    var COL_PLAYER  = '#14e82a';
    var COL_PLAYER_FILL = 'rgba(20, 232, 42, 0.36)';
    var COL_HID     = '#ff8c00';
    var COL_EV_BG   = '#e2e8f0';
    var COL_EV_INACT = '#cfd8e3';
    var COL_EV_TXT  = '#111827';
    var COL_TP_RING = '#b14eff';

    function mapTitle() {
        var id = $gameMap.mapId(), n = '';
        try {
            if (typeof $dataMapInfos !== 'undefined' && $dataMapInfos && $dataMapInfos[id]) n = $dataMapInfos[id].name || '';
        } catch (e) { n = ''; }
        try { if ($gameMap.displayName && $gameMap.displayName()) n = $gameMap.displayName(); } catch (e2) { /* ignore */ }
        return '地图 ' + id + (n ? ' ' + n : '');
    }

    function gameCanvasRect() {
        var c = (typeof Graphics !== 'undefined' && Graphics && Graphics._canvas) || null;
        if (!c) c = document.querySelector('canvas:not(#qsl-map-canvas)');
        if (!c) return null;
        var r = c.getBoundingClientRect();
        if (!r || !r.width || !r.height) return null;
        return r;
    }

    function mapSceneActive() {
        var scene = SceneManager._scene;
        if (!scene || !sceneIs(scene, Scene_Map)) return false;
        if (SceneManager.isCurrentSceneStarted) { if (!SceneManager.isCurrentSceneStarted()) return false; }
        else if (scene.isStarted && !scene.isStarted()) return false;
        if (!inGame()) return false;
        if (typeof $dataMap === 'undefined' || !$dataMap || !$dataMap.data || !$dataMap.width) return false;
        if ($gameMap.width() !== $dataMap.width || $gameMap.height() !== $dataMap.height) return false;
        return true;
    }

    function stopEv(e) { if (e.stopPropagation) e.stopPropagation(); }

    function localXY(e) {
        var r = MAPV.canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function bindUiBlocker(el) {
        ['mousedown', 'pointerdown', 'touchstart', 'touchmove', 'touchend', 'touchcancel',
         'wheel', 'contextmenu', 'dblclick'].forEach(function(n) { el.addEventListener(n, stopEv, false); });
        el.addEventListener('mousedown', function(e) { MAPV.downIn = true; stopEv(e); }, false);
        el.addEventListener('mouseup', function(e) {
            if (MAPV.downIn) { MAPV.downIn = false; stopEv(e); }
        }, false);
        el.addEventListener('pointerup', function(e) { stopEv(e); }, false);
    }

    function makeLegendSquare(color, text) {
        var wrap = document.createElement('span');
        wrap.style.cssText = 'display:inline-flex;align-items:center;gap:5px;white-space:nowrap;';
        var sw = document.createElement('span');
        sw.style.cssText = 'display:inline-block;width:13px;height:13px;background:' + color + ';border-radius:2px;flex-shrink:0;';
        var lb = document.createElement('span');
        lb.textContent = text;
        wrap.appendChild(sw); wrap.appendChild(lb);
        return wrap;
    }
    function makeLegendCircle(bg, ring, text) {
        var wrap = document.createElement('span');
        wrap.style.cssText = 'display:inline-flex;align-items:center;gap:5px;white-space:nowrap;';
        var sw = document.createElement('span');
        sw.style.cssText = 'display:inline-block;width:13px;height:13px;border-radius:50%;box-sizing:border-box;flex-shrink:0;background:' + bg + ';' +
            (ring ? 'border:2px solid ' + ring + ';' : '');
        var lb = document.createElement('span');
        lb.textContent = text;
        wrap.appendChild(sw); wrap.appendChild(lb);
        return wrap;
    }

    function ensureMapDom() {
        if (MAPV.root) return true;
        if (!document.body) return false;
        var root = document.createElement('div');
        root.id = 'qsl-map-root';
        // 根节点铺满游戏画面且 pointer-events:none，保证画面空白处点击正常传给游戏
        root.style.cssText = 'position:fixed;left:0;top:0;z-index:99990;pointer-events:none;display:none;' +
            'font-family:"Microsoft YaHei","PingFang SC",sans-serif;user-select:none;';

        // 可拖动的地图窗口容器（纯色不透明，带醒目边框和阴影）
        var win = document.createElement('div');
        win.id = 'qsl-map-win';
        win.style.cssText = 'position:absolute;left:8px;top:8px;pointer-events:auto;border:1.5px solid rgba(155,228,255,0.85);' +
            'border-radius:5px;box-shadow:0 4px 18px rgba(0,0,0,0.58);overflow:hidden;background:#0d5c78;';

        // 顶部精简拖动栏
        var dragBar = document.createElement('div');
        dragBar.id = 'qsl-map-dragbar';
        dragBar.title = '按住拖动移动地图位置';
        dragBar.style.cssText = 'height:' + BAR_H + 'px;line-height:' + BAR_H + 'px;padding:0 6px;display:flex;align-items:center;' +
            'justify-content:space-between;gap:8px;background:#083b4f;color:#e6f6fc;font-size:11px;cursor:move;' +
            'border-bottom:1px solid rgba(155,228,255,0.4);box-sizing:border-box;';
        var hdrTitle = document.createElement('span');
        hdrTitle.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:bold;';
        hdrTitle.textContent = '⠿ 拖动地图';
        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.textContent = '复位';
        resetBtn.title = '重置地图位置到左上角';
        resetBtn.style.cssText = 'cursor:pointer;padding:1px 6px;font-size:10px;line-height:1.3;color:#e6f6fc;' +
            'background:#1a617d;border:1px solid rgba(255,255,255,0.5);border-radius:3px;' +
            'font-family:inherit;flex-shrink:0;';
        dragBar.appendChild(hdrTitle);
        dragBar.appendChild(resetBtn);

        var cv = document.createElement('canvas');
        cv.id = 'qsl-map-canvas';
        cv.style.cssText = 'display:block;pointer-events:auto;cursor:default;background:#0d5c78;';

        win.appendChild(dragBar);
        win.appendChild(cv);

        // 左下角：Pos 坐标 + 传送点列表按钮
        var bl = document.createElement('div');
        bl.id = 'qsl-map-bl';
        bl.style.cssText = 'position:absolute;left:6px;bottom:6px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none;';
        var posEl = document.createElement('div');
        posEl.id = 'qsl-map-pos';
        posEl.style.cssText = 'color:#f0f7fa;font-size:13px;line-height:1.2;text-shadow:0 1px 3px rgba(0,0,0,0.9);padding-left:2px;font-weight:bold;';
        posEl.textContent = 'Pos: 0,0';
        var tpBtn = document.createElement('button');
        tpBtn.id = 'qsl-map-tpbtn';
        tpBtn.type = 'button';
        tpBtn.textContent = '传送点列表';
        tpBtn.style.cssText = 'pointer-events:auto;cursor:pointer;padding:3px 12px;font-size:12px;line-height:1.4;' +
            'color:#1f2937;background:#e5ecf0;border:1px solid rgba(15,45,60,0.5);border-radius:4px;' +
            'font-family:inherit;box-shadow:0 1px 3px rgba(0,0,0,0.38);';
        bl.appendChild(posEl);
        bl.appendChild(tpBtn);

        // 传送点列表弹窗
        var tpPanel = document.createElement('div');
        tpPanel.id = 'qsl-map-tplist';
        tpPanel.style.cssText = 'display:none;pointer-events:auto;position:absolute;left:6px;bottom:56px;min-width:220px;max-width:340px;max-height:280px;' +
            'overflow-y:auto;background:#0c3b4d;color:#f1f5f9;border:1px solid rgba(155,228,255,0.45);border-radius:6px;' +
            'padding:6px 0;font-size:12px;box-shadow:0 4px 14px rgba(0,0,0,0.52);';

        // 事件详情浮框
        var info = document.createElement('div');
        info.id = 'qsl-map-info';
        info.style.cssText = 'display:none;pointer-events:auto;position:absolute;left:6px;top:6px;max-width:340px;padding:7px 10px;' +
            'background:#0a2838;color:#fff;white-space:pre-wrap;word-break:break-all;' +
            'border:1px solid rgba(155,228,255,0.5);border-radius:6px;line-height:1.45;font-size:12px;' +
            'box-shadow:0 3px 12px rgba(0,0,0,0.55);';

        // 右下角：图例 + 大小滑块条
        var bar = document.createElement('div');
        bar.id = 'qsl-map-bar';
        bar.style.cssText = 'position:absolute;right:6px;bottom:6px;pointer-events:auto;display:flex;align-items:center;gap:12px;' +
            'padding:5px 12px;background:#0c4358;color:#f1f5f9;border:1px solid rgba(155,228,255,0.4);' +
            'border-radius:6px;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,0.45);flex-wrap:wrap;justify-content:flex-end;';
        bar.appendChild(makeLegendSquare(COL_BLOCK, '无法通行'));
        bar.appendChild(makeLegendSquare(COL_PLAYER, '你'));
        bar.appendChild(makeLegendCircle(COL_EV_BG, '', '事件'));
        bar.appendChild(makeLegendSquare(COL_HID, '可能的隐藏路径'));
        bar.appendChild(makeLegendCircle(COL_EV_BG, COL_TP_RING, '传送点'));

        var sizeWrap = document.createElement('span');
        sizeWrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap;margin-left:4px;';
        var sizeLabel = document.createElement('span');
        sizeLabel.textContent = '大小:';
        var slider = document.createElement('input');
        slider.type = 'range';
        slider.min = String(SMIN);
        slider.max = String(SMAX);
        slider.step = '1';
        slider.value = String(MAPV.tileSize);
        slider.style.cssText = 'width:82px;height:14px;cursor:pointer;accent-color:#1d8cf8;margin:0;';
        var sizeEl = document.createElement('span');
        sizeEl.style.cssText = 'min-width:30px;text-align:right;';
        sizeEl.textContent = MAPV.tileSize + 'px';
        sizeWrap.appendChild(sizeLabel);
        sizeWrap.appendChild(slider);
        sizeWrap.appendChild(sizeEl);
        bar.appendChild(sizeWrap);

        root.appendChild(win);
        root.appendChild(info);
        root.appendChild(tpPanel);
        root.appendChild(bl);
        root.appendChild(bar);

        // 交互元素阻止事件穿透到游戏
        [win, tpBtn, tpPanel, info, bar].forEach(bindUiBlocker);
        window.addEventListener('mouseup', function() { MAPV.downIn = false; }, false);

        slider.addEventListener('input', function() {
            setTileSize(parseInt(slider.value, 10), true);
        }, false);
        tpBtn.addEventListener('click', function() {
            MAPV.tpOpen = !MAPV.tpOpen;
            MAPV.tpPanel.style.display = MAPV.tpOpen ? 'block' : 'none';
            if (MAPV.tpOpen) refreshTpList(true);
        }, false);
        resetBtn.addEventListener('mousedown', stopEv, false);
        resetBtn.addEventListener('click', function(e) {
            stopEv(e);
            MAPV.winPos = null;
            saveItem(WINPOS_KEY, null);
            var rect = gameCanvasRect();
            if (rect && MAPV.lay) placeWin(rect);
            placeInfo();
        }, false);

        // 拖动顶部标题条移动整个地图窗口
        dragBar.addEventListener('mousedown', function(e) {
            if (e.button !== 0 || e.target === resetBtn) return;
            MAPV.drag = { mode: 'win', px: MAPV.winCur.x, py: MAPV.winCur.y, sx: e.clientX, sy: e.clientY, moved: false };
            if (e.preventDefault) e.preventDefault();
        }, false);

        cv.addEventListener('click', onMapClick, false);
        cv.addEventListener('dblclick', onMapDblClick, false);
        cv.addEventListener('wheel', function(e) {
            var d = e.deltaY || e.deltaX;
            if (d) {
                if (e.shiftKey) {
                    setMapOpacity(MAPV.opacity + (d < 0 ? 0.05 : -0.05), true);
                } else {
                    var step = d < 0 ? 1 : -1;
                    setTileSize(MAPV.tileSize + step, true);
                }
            }
            if (e.preventDefault) e.preventDefault();
        }, false);
        cv.addEventListener('mousedown', function(e) {
            if (e.button !== 0 || !MAPV.lay) return;
            var canPan = MAPV.lay.mw > MAPV.lay.vw + 1 || MAPV.lay.mh > MAPV.lay.vh + 1;
            // 地图未超出窗口时，按住地图本身也可以直接拖动移动窗口；超出窗口时拖动平移内容
            MAPV.drag = canPan
                ? { mode: 'pan', px: MAPV.ox, py: MAPV.oy, sx: e.clientX, sy: e.clientY, moved: false }
                : { mode: 'win', px: MAPV.winCur.x, py: MAPV.winCur.y, sx: e.clientX, sy: e.clientY, moved: false };
            if (e.preventDefault) e.preventDefault();
        }, false);
        cv.addEventListener('mousemove', function(e) {
            if (MAPV.drag || !MAPV.lay || !MAPV.base) return;
            var p = localXY(e), L = MAPV.lay;
            var tx = Math.floor((p.x - L.mx) / L.s);
            var ty = Math.floor((p.y - L.my) / L.s);
            if (tx >= 0 && ty >= 0 && tx < MAPV.base.w && ty < MAPV.base.h) {
                if (!MAPV.hover || MAPV.hover.x !== tx || MAPV.hover.y !== ty) {
                    MAPV.hover = { x: tx, y: ty };
                    MAPV.dirty = true;
                }
            } else if (MAPV.hover) {
                MAPV.hover = null;
                MAPV.dirty = true;
            }
            var canPan = L.mw > L.vw + 1 || L.mh > L.vh + 1;
            cv.style.cursor = canPan ? 'grab' : 'move';
        }, false);
        cv.addEventListener('mouseleave', function() {
            if (MAPV.hover) { MAPV.hover = null; MAPV.dirty = true; }
        }, false);
        window.addEventListener('mousemove', onDragMove, true);
        window.addEventListener('mouseup', onDragEnd, true);

        document.body.appendChild(root);
        MAPV.root = root; MAPV.win = win; MAPV.dragBar = dragBar; MAPV.hdrTitle = hdrTitle;
        MAPV.canvas = cv; MAPV.ctx = cv.getContext('2d'); MAPV.info = info;
        MAPV.bl = bl; MAPV.posEl = posEl; MAPV.tpBtn = tpBtn; MAPV.tpPanel = tpPanel;
        MAPV.bar = bar; MAPV.slider = slider; MAPV.sizeEl = sizeEl;
        return !!MAPV.ctx;
    }

    function onDragMove(e) {
        var d = MAPV.drag;
        if (!d) return;
        var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
        if (!d.moved && dx * dx + dy * dy < 16) return;
        d.moved = true;
        if (d.mode === 'win') {
            MAPV.winPos = { x: d.px + dx, y: d.py + dy };
            var rect = gameCanvasRect();
            if (rect && MAPV.lay) placeWin(rect);
            placeInfo();
            if (MAPV.canvas) MAPV.canvas.style.cursor = 'move';
        } else {
            setOffset(d.px + dx, d.py + dy);
            if (MAPV.canvas) MAPV.canvas.style.cursor = 'grabbing';
        }
    }

    function onDragEnd() {
        var d = MAPV.drag;
        if (!d) return;
        MAPV.drag = null;
        if (d.moved) {
            MAPV.suppress = true;
            setTimeout(function() { MAPV.suppress = false; }, 80);
            if (d.mode === 'win') {
                MAPV.winPos = { x: MAPV.winCur.x, y: MAPV.winCur.y };
                saveItem(WINPOS_KEY, JSON.stringify({ x: Math.round(MAPV.winPos.x), y: Math.round(MAPV.winPos.y) }));
            }
        }
        if (MAPV.canvas && MAPV.lay) {
            MAPV.canvas.style.cursor = (MAPV.lay.mw > MAPV.lay.vw + 1 || MAPV.lay.mh > MAPV.lay.vh + 1) ? 'grab' : 'move';
        }
    }

    //---- 地图数据初始化 ------------------------------------------------------
    function startBase(key) {
        var w = $gameMap.width(), h = $gameMap.height(), n = w * h;
        var b = { key: key, w: w, h: h, data: $dataMap.data, passMask: new Uint8Array(n), an: {}, hidCells: [], stats: { pockets: 0, skipped: 0 } };
        // bit0=下(2), bit1=左(4), bit2=右(6), bit3=上(8)
        var DIRS = [2, 4, 6, 8];
        for (var y = 0; y < h; y++) {
            for (var x = 0; x < w; x++) {
                var m = 0;
                for (var k = 0; k < 4; k++) {
                    var ok = false;
                    try { ok = !!$gameMap.isPassable(x, y, DIRS[k]); } catch (e) { ok = false; }
                    if (ok) m |= (1 << k);
                }
                b.passMask[y * w + x] = m;
            }
        }
        try { analyzeMap(b); } catch (e3) { console.warn('[QuickSaveLoad] 地图分析失败', e3); b.an = b.an || {}; b.hidCells = []; }
        MAPV.base = b;
        MAPV.dirty = true;
        MAPV.layKey = '';
        MAPV.centerPlayer = true;
        MAPV.ox = 0; MAPV.oy = 0;
        MAPV.hover = null;
        MAPV.tpSig = '';
        selectEvent(null);
    }

    //---- 事件 ----------------------------------------------------------------
    var CLS_NAME = { ev: '普通事件', tp: '传送点', hid: '可能的隐藏路径' };

    function scanList(list, visit, depth, seen) {
        if (!list) return;
        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (!c) continue;
            visit(c);
            if (c.code === 117 && depth < 2 && typeof $dataCommonEvents !== 'undefined' && $dataCommonEvents) {
                var cid = c.parameters && c.parameters[0];
                if (cid && !seen[cid]) {
                    seen[cid] = true;
                    var ce = $dataCommonEvents[cid];
                    if (ce) scanList(ce.list, visit, depth + 1, seen);
                }
            }
        }
    }

    function analyzeEventData(d) {
        var res = { tps: [], through: [] };
        var pages = d.pages || [];
        for (var pi = 0; pi < pages.length; pi++) {
            var list = pages[pi] && pages[pi].list;
            var on = false, off = false;
            scanList(list, function(c) {
                var p = c.parameters || [];
                if (c.code === 201) {
                    res.tps.push({ page: pi + 1, byVar: p[0] === 1, mapId: p[1], x: p[2], y: p[3] });
                } else if (c.code === 205 && p[0] === -1 && p[1] && p[1].list) {
                    for (var k = 0; k < p[1].list.length; k++) {
                        var mc = p[1].list[k] && p[1].list[k].code;
                        if (mc === 37) on = true;
                        else if (mc === 38) off = true;
                    }
                } else if ((c.code === 355 || c.code === 655) && /through/i.test(String(p[0] || ''))) {
                    if (/through\s*=\s*false|setThrough\(\s*false/i.test(String(p[0]))) off = true; else on = true;
                }
            }, 0, {});
            if (on && !off) res.through.push(pi + 1);
        }
        return res;
    }

    function classOf(an) {
        if (an.tps.length) return 'tp';
        if (an.through.length) return 'hid';
        return 'ev';
    }

    function analyzeMap(b) {
        var w = b.w, h = b.h, data = b.data, n = w * h, i, x, y;
        b.an = {}; b.hidCells = []; b.stats = { pockets: 0, skipped: 0 };
        var curId = $gameMap.mapId();
        var tpCells = {};
        var evs = $dataMap.events || [];
        for (i = 0; i < evs.length; i++) {
            var d = evs[i];
            if (!d) continue;
            var an = analyzeEventData(d);
            an.cls = classOf(an);
            b.an[d.id] = an;
            if (an.tps.length) {
                tpCells[d.x + ',' + d.y] = true;
                for (var t = 0; t < an.tps.length; t++) {
                    var tp = an.tps[t];
                    if (!tp.byVar && tp.mapId === curId) tpCells[tp.x + ',' + tp.y] = true;
                }
            }
        }
        if (n > 90000) return;
        var DIRS = [[2, 0, 1], [4, -1, 0], [6, 1, 0], [8, 0, -1]];
        var mask = b.passMask, vis = new Uint8Array(n);
        for (y = 0; y < h; y++) {
            for (x = 0; x < w; x++) {
                var idx = y * w + x, v = 0;
                for (var z = 0; z < 4; z++) { var tid = data[(z * h + y) * w + x] || 0; if (tid > 0 && tid < 8192) { v = 1; break; } }
                vis[idx] = v;
            }
        }
        var comp = new Int32Array(n).fill(-1), sizes = [], queue = new Int32Array(n);
        for (i = 0; i < n; i++) {
            if (comp[i] !== -1 || !mask[i]) continue;
            var label = sizes.length, head = 0, tail = 0, cnt = 0;
            queue[tail++] = i; comp[i] = label;
            while (head < tail) {
                var cur = queue[head++]; cnt++;
                var cx = cur % w, cy = (cur - cx) / w;
                for (var q = 0; q < 4; q++) {
                    if (!(mask[cur] & (1 << q))) continue;
                    var nx = cx + DIRS[q][1], ny = cy + DIRS[q][2];
                    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
                    var ni = ny * w + nx;
                    if (comp[ni] !== -1 || !(mask[ni] & (1 << [3, 2, 1, 0][q]))) continue;
                    comp[ni] = label; queue[tail++] = ni;
                }
            }
            sizes.push(cnt);
        }
        if (!sizes.length) return;
        var main = 0;
        for (i = 1; i < sizes.length; i++) if (sizes[i] > sizes[main]) main = i;
        var R = {}; R[main] = true;
        var px = $gamePlayer.x, py = $gamePlayer.y;
        if (px >= 0 && py >= 0 && px < w && py < h && comp[py * w + px] >= 0) R[comp[py * w + px]] = true;
        var explained = {};
        for (var key in tpCells) {
            var kk = key.split(',');
            var tx = parseInt(kk[0], 10), ty = parseInt(kk[1], 10);
            if (tx >= 0 && ty >= 0 && tx < w && ty < h && comp[ty * w + tx] >= 0) explained[comp[ty * w + tx]] = true;
        }
        var perComp = {}, touchEdge = {};
        for (y = 0; y < h; y++) {
            for (x = 0; x < w; x++) {
                if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && comp[y * w + x] >= 0) touchEdge[comp[y * w + x]] = true;
            }
        }
        for (y = 0; y < h; y++) {
            for (x = 0; x < w; x++) {
                var ci = comp[y * w + x];
                if (ci < 0 || R[ci] || explained[ci] || touchEdge[ci] || sizes[ci] < 3 || sizes[ci] > 100) continue;
                for (var dd = 0; dd < 4; dd++) {
                    var bx = x + DIRS[dd][1], by = y + DIRS[dd][2], ax = x + DIRS[dd][1] * 2, ay = y + DIRS[dd][2] * 2;
                    if (ax < 0 || ay < 0 || ax >= w || ay >= h) continue;
                    var bi = by * w + bx, ai = ay * w + ax;
                    if (!vis[bi] || mask[bi]) continue;
                    if (comp[ai] < 0 || !R[comp[ai]]) continue;
                    (perComp[ci] = perComp[ci] || []).push({ x: bx, y: by, size: sizes[ci], fx: ax, fy: ay, tx: x, ty: y });
                }
            }
        }
        var seenCell = {};
        for (var cc in perComp) {
            var cells = perComp[cc];
            if (cells.length > 4) { b.stats.skipped++; continue; }
            b.stats.pockets++;
            for (i = 0; i < cells.length; i++) {
                var ck = cells[i].x + ',' + cells[i].y;
                if (seenCell[ck]) continue;
                seenCell[ck] = true;
                b.hidCells.push(cells[i]);
            }
        }
    }

    function collectEvents() {
        var out = [];
        var evs = $gameMap.events();
        var an = (MAPV.base && MAPV.base.an) || {};
        for (var i = 0; i < evs.length; i++) {
            var ev = evs[i];
            if (!ev) continue;
            var d = ev.event ? ev.event() : null;
            if (!d) continue;
            var active = !ev._erased && ev._pageIndex >= 0;
            var hasImg = !!((ev._characterName && ev._characterName !== '') || ev._tileId > 0) && !ev._transparent;
            var a = an[d.id];
            if (!a) { a = analyzeEventData(d); a.cls = classOf(a); an[d.id] = a; }
            out.push({ kind: 'e', key: 'e' + ev.eventId(), ev: ev, d: d, id: ev.eventId(), x: ev.x, y: ev.y,
                       rx: (typeof ev._realX === 'number') ? ev._realX : ev.x,
                       ry: (typeof ev._realY === 'number') ? ev._realY : ev.y,
                       active: active, hasImg: hasImg, an: a, cls: a.cls });
        }
        MAPV.events = out;
        return out;
    }

    var TRIGGERS = ['动作键', '玩家接触', '事件接触', '自动执行', '并行处理'];
    function nameOf(arr, id) {
        var o = arr && arr[id];
        var n = o && (typeof o === 'string' ? o : o.name);
        return n ? '「' + n + '」' : '';
    }
    function mapNameOf(id) {
        try { return $dataMapInfos && $dataMapInfos[id] && $dataMapInfos[id].name ? '「' + $dataMapInfos[id].name + '」' : ''; }
        catch (e) { return ''; }
    }
    function pageCheck(ev, page) {
        var c = page.conditions || {}, why = [], mapId = $gameMap.mapId();
        try {
            if (c.switch1Valid && !$gameSwitches.value(c.switch1Id))
                why.push('开关#' + c.switch1Id + nameOf($dataSystem.switches, c.switch1Id) + '为OFF');
            if (c.switch2Valid && !$gameSwitches.value(c.switch2Id))
                why.push('开关#' + c.switch2Id + nameOf($dataSystem.switches, c.switch2Id) + '为OFF');
            if (c.variableValid && !($gameVariables.value(c.variableId) >= c.variableValue))
                why.push('变量#' + c.variableId + nameOf($dataSystem.variables, c.variableId) +
                         '需≥' + c.variableValue + '（现为' + $gameVariables.value(c.variableId) + '）');
            if (c.selfSwitchValid && !$gameSelfSwitches.value([mapId, ev.eventId(), c.selfSwitchCh]))
                why.push('独立开关' + c.selfSwitchCh + '为OFF');
            if (c.itemValid && !$gameParty.hasItem($dataItems[c.itemId]))
                why.push('没有物品' + nameOf($dataItems, c.itemId));
            if (c.actorValid) {
                var a = $gameActors.actor(c.actorId);
                if (!a || $gameParty.members().indexOf(a) < 0) why.push('队伍里没有角色' + nameOf($dataActors, c.actorId));
            }
        } catch (e) { /* ignore */ }
        return why;
    }
    function tpText(tp) {
        if (tp.byVar) return '第' + tp.page + '页：目的地由变量决定（地图#' + tp.mapId + '，X#' + tp.x + '，Y#' + tp.y + '）';
        var cur = $gameMap.mapId();
        var nm = tp.mapId === cur ? '本图' : '地图 ' + tp.mapId + mapNameOf(tp.mapId);
        return '第' + tp.page + '页：→ ' + nm + ' (' + tp.x + ', ' + tp.y + ')';
    }
    function describeEvent(item) {
        var ev = item.ev, d = item.d, pages = d.pages || [];
        var lines = [];
        lines.push('事件 #' + item.id + (d.name ? '「' + d.name + '」' : '（无名称）'));
        var clsText = '类别：' + CLS_NAME[item.cls] + (item.cls === 'tp' ? '（紫圈）' : item.cls === 'hid' ? '（橙）' : '（灰圆）');
        lines.push(clsText);
        var an = item.an;
        if (an.tps.length) {
            var shown = Math.min(an.tps.length, 4);
            for (var t = 0; t < shown; t++) lines.push('  传送 ' + tpText(an.tps[t]));
            if (an.tps.length > shown) lines.push('  …… 还有 ' + (an.tps.length - shown) + ' 处传送');
        }
        if (an.through.length) {
            lines.push('  可能的隐藏路径：第 ' + an.through.join('、') + ' 页让玩家「穿墙」（Through ON）且没关');
        }
        var cur = ev._pageIndex;
        var curPage = (item.active && pages[cur]) ? pages[cur] : null;
        var trig = curPage ? TRIGGERS[curPage.trigger] : (pages[0] ? TRIGGERS[pages[0].trigger] + '（第1页）' : '未知');
        lines.push('坐标 (' + item.x + ', ' + item.y + ')    触发：' + (trig || '未知'));
        if (item.active) {
            lines.push('当前页：第 ' + (cur + 1) + ' / ' + pages.length + ' 页（出现中' +
                       (item.hasImg ? '' : '，无图像') + '）');
        } else if (ev._erased) {
            lines.push('当前页：无（未出现：已被「暂时消除事件」擦除）');
        } else {
            lines.push('当前页：无 / 共 ' + pages.length + ' 页（未出现：页面条件不满足）');
        }
        var max = Math.min(pages.length, 6);
        for (var i = 0; i < max; i++) {
            var why = pageCheck(ev, pages[i]);
            var line = '  第' + (i + 1) + '页 ' + (why.length ? '✗ ' + why.join('；') : '✓ 条件满足');
            if (i === cur && item.active) line += '  ◀当前';
            lines.push(line);
        }
        if (pages.length > max) lines.push('  …… 还有 ' + (pages.length - max) + ' 页');
        return lines.join('\n');
    }
    function describeCell(c) {
        return ['可能的隐藏路径（橙）：薄墙 (' + c.x + ', ' + c.y + ')',
                '这格看起来是障碍，一侧 (' + c.fx + ', ' + c.fy + ') 是你能走到的区域，',
                '另一侧 (' + c.tx + ', ' + c.ty + ') 起有一片 ' + c.size + ' 格的空地，从地图上走不过去，',
                '本图也没有传送事件通到那里。可以试试在这里撞墙/调查（只是猜测，可能是装饰）。'].join('\n');
    }

    function selectEvent(item) {
        MAPV.sel = item ? item.key : null;
        if (!item) { MAPV.selIds = ''; MAPV.selIdx = 0; }
        MAPV.dirty = true;
        if (MAPV.info && !item) { MAPV.info.style.display = 'none'; MAPV.infoText = ''; }
    }

    function setMapOpacity(v, save) {
        v = Math.max(0.2, Math.min(1, Math.round(v * 20) / 20));
        MAPV.opacity = v;
        if (save !== false) saveItem(OPACITY_KEY, String(v));
        MAPV.dirty = true;
    }
    function setTileSize(sz, save) {
        sz = Math.max(SMIN, Math.min(SMAX, Math.round(sz || SDEF)));
        if (sz === MAPV.tileSize && MAPV.sizeEl && MAPV.sizeEl.textContent === sz + 'px') return;
        MAPV.tileSize = sz;
        if (MAPV.slider && MAPV.slider.value !== String(sz)) MAPV.slider.value = String(sz);
        if (MAPV.sizeEl) MAPV.sizeEl.textContent = sz + 'px';
        if (save !== false) saveItem(SIZE_KEY, String(sz));
        MAPV.layKey = '';
        MAPV.dirty = true;
    }
    QSL.setMapOpacity = function(v) { setMapOpacity(v, true); };
    QSL.adjustMapOpacity = function(delta) { setMapOpacity(MAPV.opacity + delta, true); return MAPV.opacity; };

    function collectPickables() {
        var list = collectEvents().slice();
        var cells = (MAPV.base && MAPV.base.hidCells) || [];
        for (var i = 0; i < cells.length; i++) {
            list.push({ kind: 'c', key: 'c' + cells[i].x + '_' + cells[i].y, cell: cells[i], x: cells[i].x, y: cells[i].y, id: 1000000 + i });
        }
        return list;
    }

    function onMapClick(e) {
        try {
            if (MAPV.suppress || !MAPV.lay || !MAPV.base) return;
            var p = localXY(e), L = MAPV.lay;
            var radius = Math.max(L.s * 0.65, 9);
            var list = collectPickables(), cands = [];
            for (var i = 0; i < list.length; i++) {
                var it = list[i];
                var cx = L.mx + (it.x + 0.5) * L.s, cy = L.my + (it.y + 0.5) * L.s;
                var dist = Math.sqrt((cx - p.x) * (cx - p.x) + (cy - p.y) * (cy - p.y));
                if (dist <= radius) cands.push({ it: it, dist: dist });
            }
            if (!cands.length) { selectEvent(null); return; }
            cands.sort(function(a, b) { return (a.dist - b.dist) || (a.it.id - b.it.id); });
            var ids = cands.map(function(c) { return c.it.key; }).join(',');
            var idx = (ids === MAPV.selIds) ? (MAPV.selIdx + 1) % cands.length : 0;
            MAPV.selIds = ids; MAPV.selIdx = idx;
            MAPV.sel = cands[idx].it.key;
            MAPV.infoText = '';
            MAPV.dirty = true;
            refreshInfo();
        } catch (err) {
            console.error('[QuickSaveLoad] 地图点击处理失败', err);
        }
    }

    function doTransfer(mapId, x, y, label) {
        try {
            if (!inGame()) return false;
            if ($gameMap.isEventRunning && $gameMap.isEventRunning()) {
                toast('事件进行中，请稍后再传送');
                buzzer();
                return false;
            }
            var curMap = $gameMap.mapId();
            var dir = ($gamePlayer.direction && $gamePlayer.direction()) || 2;
            $gamePlayer.reserveTransfer(mapId, x, y, dir, 0);
            var blocked = '';
            if (mapId === curMap && MAPV.base && MAPV.base.passMask) {
                if (x >= 0 && y >= 0 && x < MAPV.base.w && y < MAPV.base.h && MAPV.base.passMask[y * MAPV.base.w + x] === 0) {
                    blocked = '（该格不可通行）';
                }
            }
            toast((label || ('已传送到 ' + (mapId === curMap ? '本图' : '地图 ' + mapId) + ' (' + x + ', ' + y + ')')) + blocked);
            MAPV.dirty = true;
            return true;
        } catch (err) {
            console.error('[QuickSaveLoad] 传送失败', err);
            toast('传送失败');
            return false;
        }
    }

    function resolveTpTarget(tp) {
        if (!tp) return null;
        if (tp.byVar) {
            return {
                mapId: $gameVariables.value(tp.mapId) || 0,
                x: $gameVariables.value(tp.x) || 0,
                y: $gameVariables.value(tp.y) || 0
            };
        }
        return { mapId: tp.mapId, x: tp.x, y: tp.y };
    }

    function onMapDblClick(e) {
        try {
            if (!MAPV.lay || !MAPV.base) return;
            var p = localXY(e), L = MAPV.lay;
            var tx = Math.floor((p.x - L.mx) / L.s);
            var ty = Math.floor((p.y - L.my) / L.s);
            if (tx < 0 || ty < 0 || tx >= MAPV.base.w || ty >= MAPV.base.h) return;
            doTransfer($gameMap.mapId(), tx, ty);
        } catch (err) {
            console.error('[QuickSaveLoad] 双击传送失败', err);
        }
    }

    function makeMiniBtn(text, bg, fg, onClick) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.style.cssText = 'cursor:pointer;padding:2px 8px;font-size:11px;line-height:1.35;color:' + (fg || '#fff') + ';' +
            'background:' + (bg || '#1a617d') + ';border:1px solid rgba(255,255,255,0.38);border-radius:3px;' +
            'font-family:inherit;white-space:nowrap;flex-shrink:0;';
        b.addEventListener('mousedown', stopEv, false);
        b.addEventListener('click', function(e) {
            stopEv(e);
            onClick(e);
        }, false);
        return b;
    }

    function collectEventSwitches(item) {
        var out = [], seen = {}, ev = item.ev, pages = (item.d && item.d.pages) || [];
        var mapId = $gameMap.mapId();
        for (var i = 0; i < pages.length; i++) {
            var c = (pages[i] && pages[i].conditions) || {};
            if (c.switch1Valid && c.switch1Id) {
                var k1 = 'sw:' + c.switch1Id;
                if (!seen[k1]) {
                    seen[k1] = true;
                    out.push({ type: 'sw', id: c.switch1Id, label: '开关#' + c.switch1Id + nameOf($dataSystem.switches, c.switch1Id), value: !!$gameSwitches.value(c.switch1Id) });
                }
            }
            if (c.switch2Valid && c.switch2Id) {
                var k2 = 'sw:' + c.switch2Id;
                if (!seen[k2]) {
                    seen[k2] = true;
                    out.push({ type: 'sw', id: c.switch2Id, label: '开关#' + c.switch2Id + nameOf($dataSystem.switches, c.switch2Id), value: !!$gameSwitches.value(c.switch2Id) });
                }
            }
            if (c.selfSwitchValid && c.selfSwitchCh) {
                var ks = 'self:' + c.selfSwitchCh;
                if (!seen[ks]) {
                    seen[ks] = true;
                    out.push({ type: 'self', ch: c.selfSwitchCh, label: '独立开关 ' + c.selfSwitchCh, value: !!$gameSelfSwitches.value([mapId, ev.eventId(), c.selfSwitchCh]) });
                }
            }
        }
        return out;
    }

    //---- MTool 风格事件解释器 ------------------------------------------------
    var INTERP_WIN = null;

    function formatCond(p) {
        if (!p || !p.length) return '条件';
        var t = p[0];
        if (t === 0) return '开关#' + p[1] + nameOf($dataSystem.switches, p[1]) + ' 为 ' + (p[2] === 0 ? 'ON' : 'OFF');
        if (t === 1) {
            var op = ['=', '≥', '≤', '>', '<', '≠'][p[4]] || '?';
            var rhs = p[2] === 0 ? p[3] : ('变量#' + p[3] + nameOf($dataSystem.variables, p[3]));
            return '变量#' + p[1] + nameOf($dataSystem.variables, p[1]) + ' ' + op + ' ' + rhs;
        }
        if (t === 2) return '独立开关 ' + p[1] + ' 为 ' + (p[2] === 0 ? 'ON' : 'OFF');
        if (t === 3) return '计时器 ' + (p[2] === 0 ? '≥' : '≤') + ' ' + p[1] + '秒';
        if (t === 4) return '角色#' + p[1] + nameOf($dataActors, p[1]);
        if (t === 7) return '金币 ' + ['≥', '≤', '<'][p[2]] + ' ' + p[1];
        if (t === 8) return '持有物品' + nameOf($dataItems, p[1]);
        if (t === 9) return '持有武器' + nameOf($dataWeapons, p[1]);
        if (t === 10) return '持有防具' + nameOf($dataArmors, p[1]);
        if (t === 11) return '按下按键 ' + p[1];
        if (t === 12) return '脚本: ' + String(p[1] || '');
        return '条件(类型 ' + t + ')';
    }

    function formatCmd(c) {
        if (!c || c.code === 0) return null;
        var p = c.parameters || [], code = c.code;
        if (code === 101) return { col: '#93c5fd', txt: '◆ 显示文字' + (p[0] ? ' [' + p[0] + ']' : '') };
        if (code === 401) return { col: '#f8fafc', txt: '  「' + String(p[0] || '') + '」' };
        if (code === 102) return { col: '#93c5fd', txt: '◆ 显示选项: ' + (p[0] || []).join(' / ') };
        if (code === 402) return { col: '#fde68a', txt: '：选项「' + (p[1] || '') + '」' };
        if (code === 403) return { col: '#fde68a', txt: '：取消选项' };
        if (code === 404) return { col: '#94a3b8', txt: '：选项结束' };
        if (code === 103) return { col: '#93c5fd', txt: '◆ 数值输入 → 变量#' + p[0] };
        if (code === 104) return { col: '#93c5fd', txt: '◆ 物品选择 → 变量#' + p[0] };
        if (code === 108 || code === 408) return { col: '#6ee7b7', txt: '# ' + String(p[0] || '') };
        if (code === 111) return { col: '#fbbf24', txt: '◆ 如果: ' + formatCond(p) };
        if (code === 411) return { col: '#fbbf24', txt: '：否则' };
        if (code === 412) return { col: '#94a3b8', txt: '：条件结束' };
        if (code === 112) return { col: '#c084fc', txt: '◆ 循环开始' };
        if (code === 413) return { col: '#94a3b8', txt: '：循环重复' };
        if (code === 113) return { col: '#c084fc', txt: '◆ 跳出循环' };
        if (code === 115) return { col: '#f87171', txt: '◆ 中断事件处理' };
        if (code === 117) {
            var ce = (typeof $dataCommonEvents !== 'undefined' && $dataCommonEvents && $dataCommonEvents[p[0]]) || null;
            return { col: '#38bdf8', txt: '◆ 公共事件 #' + p[0] + (ce && ce.name ? '「' + ce.name + '」' : '') };
        }
        if (code === 118) return { col: '#a5b4fc', txt: '◆ 标签: ' + p[0] };
        if (code === 119) return { col: '#a5b4fc', txt: '◆ 跳转到标签: ' + p[0] };
        if (code === 121) {
            var r1 = p[0] === p[1] ? ('#' + p[0] + nameOf($dataSystem.switches, p[0])) : ('#' + p[0] + '~#' + p[1]);
            return { col: '#86efac', txt: '◆ 开关操作: ' + r1 + ' = ' + (p[2] === 0 ? 'ON' : 'OFF') };
        }
        if (code === 122) {
            var r2 = p[0] === p[1] ? ('#' + p[0] + nameOf($dataSystem.variables, p[0])) : ('#' + p[0] + '~#' + p[1]);
            var vop = ['=', '+=', '-=', '*=', '/=', '%='][p[2]] || '=';
            var vrhs = p[3] === 0 ? p[4] : (p[3] === 1 ? ('变量#' + p[4]) : (p[3] === 2 ? ('随机 ' + p[4] + '~' + p[5]) : String(p[4] || '')));
            return { col: '#86efac', txt: '◆ 变量操作: ' + r2 + ' ' + vop + ' ' + vrhs };
        }
        if (code === 123) return { col: '#86efac', txt: '◆ 独立开关: ' + p[0] + ' = ' + (p[1] === 0 ? 'ON' : 'OFF') };
        if (code === 125) return { col: '#fcd34d', txt: '◆ 金币 ' + (p[0] === 0 ? '+' : '-') + ' ' + (p[1] === 0 ? p[2] : ('变量#' + p[2])) };
        if (code === 126) return { col: '#fcd34d', txt: '◆ 物品' + nameOf($dataItems, p[0]) + ' ' + (p[1] === 0 ? '+' : '-') + ' ' + (p[2] === 0 ? p[3] : ('变量#' + p[3])) };
        if (code === 127) return { col: '#fcd34d', txt: '◆ 武器' + nameOf($dataWeapons, p[0]) + ' ' + (p[1] === 0 ? '+' : '-') + ' ' + (p[2] === 0 ? p[3] : ('变量#' + p[3])) };
        if (code === 128) return { col: '#fcd34d', txt: '◆ 防具' + nameOf($dataArmors, p[0]) + ' ' + (p[1] === 0 ? '+' : '-') + ' ' + (p[2] === 0 ? p[3] : ('变量#' + p[3])) };
        if (code === 129) return { col: '#fcd34d', txt: '◆ 队员 ' + (p[1] === 0 ? '加入' : '离队') + ': 角色#' + p[0] + nameOf($dataActors, p[0]) };
        if (code === 201) {
            var tp = { byVar: p[0] === 1, mapId: p[1], x: p[2], y: p[3] };
            var desc = tp.byVar
                ? ('变量地图#' + tp.mapId + ' (' + 'X#' + tp.x + ', Y#' + tp.y + ')')
                : ('地图 ' + tp.mapId + mapNameOf(tp.mapId) + ' (' + tp.x + ', ' + tp.y + ')');
            return { col: '#d8b4fe', txt: '◆ 场所移动 → ' + desc, tp: tp };
        }
        if (code === 205) {
            var who = p[0] === -1 ? '玩家' : (p[0] === 0 ? '本事件' : ('事件#' + p[0]));
            var acts = [];
            if (p[1] && p[1].list) {
                for (var k = 0; k < p[1].list.length; k++) {
                    var mc = p[1].list[k] && p[1].list[k].code;
                    if (mc === 37) acts.push('穿墙ON');
                    else if (mc === 38) acts.push('穿墙OFF');
                    else if (mc === 39) acts.push('透明ON');
                    else if (mc === 40) acts.push('透明OFF');
                }
            }
            return { col: '#fdba74', txt: '◆ 移动路线 (' + who + ')' + (acts.length ? ' [' + acts.join(', ') + ']' : '') };
        }
        if (code === 214) return { col: '#fca5a5', txt: '◆ 暂时消除事件' };
        if (code === 221) return { col: '#cbd5e1', txt: '◆ 画面淡出' };
        if (code === 222) return { col: '#cbd5e1', txt: '◆ 画面淡入' };
        if (code === 230) return { col: '#cbd5e1', txt: '◆ 等待 ' + p[0] + ' 帧' };
        if (code === 231) return { col: '#cbd5e1', txt: '◆ 显示图片 #' + p[0] + (p[1] ? '「' + p[1] + '」' : '') };
        if (code === 241) return { col: '#cbd5e1', txt: '◆ 播放BGM: ' + ((p[0] && p[0].name) || '') };
        if (code === 250) return { col: '#cbd5e1', txt: '◆ 播放SE: ' + ((p[0] && p[0].name) || '') };
        if (code === 301) return { col: '#f87171', txt: '◆ 战斗处理 (敌群#' + (p[1] || p[0]) + ')' };
        if (code === 302) return { col: '#fcd34d', txt: '◆ 商店处理' };
        if (code === 355 || code === 655) return { col: '#67e8f9', txt: (code === 355 ? '◆ 脚本: ' : '        ') + String(p[0] || '') };
        if (code === 356) return { col: '#f9a8d4', txt: '◆ 插件指令: ' + String(p[0] || '') };
        if (code === 357) return { col: '#f9a8d4', txt: '◆ 插件指令: ' + p[0] + ' :: ' + p[1] };
        if (code === 505 || code === 601 || code === 602 || code === 603 || code === 604) return null;
        return { col: '#94a3b8', txt: '◆ 指令 #' + code };
    }

    function openEventInterpreter(item, pageIdx) {
        if (!item || !item.d || !document.body) return;
        if (!INTERP_WIN) {
            var win = document.createElement('div');
            win.id = 'qsl-ev-interp';
            win.style.cssText = 'position:fixed;left:80px;top:60px;width:540px;max-width:92vw;height:440px;max-height:86vh;' +
                'z-index:99995;display:none;flex-direction:column;background:#082433;color:#e2f1f8;' +
                'border:1.5px solid rgba(155,228,255,0.75);border-radius:6px;box-shadow:0 8px 28px rgba(0,0,0,0.65);' +
                'font-family:"Microsoft YaHei","PingFang SC",Consolas,monospace;user-select:text;';
            bindUiBlocker(win);

            var hdr = document.createElement('div');
            hdr.style.cssText = 'padding:6px 10px;background:#0b3a4f;border-bottom:1px solid rgba(155,228,255,0.35);' +
                'display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;border-radius:5px 5px 0 0;';
            var title = document.createElement('span');
            title.style.cssText = 'font-size:12px;font-weight:bold;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
            var hBtns = document.createElement('div');
            hBtns.style.cssText = 'display:flex;align-items:center;gap:6px;flex-shrink:0;';
            var runBtn = makeMiniBtn('触发此页', '#15803d', '#fff', function() {
                var st = INTERP_WIN._state;
                if (!st || !st.page || !st.page.list) return;
                if ($gameMap.isEventRunning && $gameMap.isEventRunning()) {
                    toast('当前已有事件在执行中');
                    return;
                }
                try {
                    $gameMap._interpreter.setup(st.page.list, st.item.id);
                    toast('已触发事件 #' + st.item.id + ' 第' + (st.pi + 1) + '页');
                } catch (err) {
                    console.error('[QuickSaveLoad] 触发事件失败', err);
                    toast('触发失败');
                }
            });
            var copyBtn = makeMiniBtn('复制文本', '#0e7490', '#fff', function() {
                var st = INTERP_WIN._state;
                if (!st || !st.plain) return;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(st.plain);
                    }
                    toast('已复制当前页指令文本');
                } catch (e) { toast('复制失败'); }
            });
            var closeX = document.createElement('span');
            closeX.textContent = '×';
            closeX.style.cssText = 'cursor:pointer;font-size:17px;line-height:1;padding:0 4px;opacity:0.85;';
            closeX.addEventListener('mousedown', stopEv, false);
            closeX.addEventListener('click', function() { win.style.display = 'none'; }, false);
            hBtns.appendChild(runBtn);
            hBtns.appendChild(copyBtn);
            hBtns.appendChild(closeX);
            hdr.appendChild(title);
            hdr.appendChild(hBtns);

            // 拖动标题栏
            var dr = null;
            hdr.addEventListener('mousedown', function(e) {
                if (e.button !== 0 || e.target === runBtn || e.target === copyBtn || e.target === closeX) return;
                var r = win.getBoundingClientRect();
                dr = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top };
                e.preventDefault();
            }, false);
            window.addEventListener('mousemove', function(e) {
                if (!dr) return;
                var x = Math.max(0, Math.min(window.innerWidth - 120, dr.ox + e.clientX - dr.sx));
                var y = Math.max(0, Math.min(window.innerHeight - 60, dr.oy + e.clientY - dr.sy));
                win.style.left = Math.round(x) + 'px';
                win.style.top = Math.round(y) + 'px';
            }, true);
            window.addEventListener('mouseup', function() { dr = null; }, true);

            var tabs = document.createElement('div');
            tabs.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;padding:6px 10px;background:#0a2d3e;border-bottom:1px solid rgba(155,228,255,0.2);user-select:none;';
            var meta = document.createElement('div');
            meta.style.cssText = 'padding:5px 10px;font-size:11px;color:#a5d8ea;background:#07202d;border-bottom:1px solid rgba(155,228,255,0.16);';
            var listEl = document.createElement('div');
            listEl.style.cssText = 'flex:1;overflow-y:auto;padding:6px 10px;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-all;';

            win.appendChild(hdr);
            win.appendChild(tabs);
            win.appendChild(meta);
            win.appendChild(listEl);
            document.body.appendChild(win);
            INTERP_WIN = { win: win, title: title, tabs: tabs, meta: meta, listEl: listEl, _state: null };
        }

        var pages = item.d.pages || [];
        var pi = Math.max(0, Math.min(pages.length - 1, pageIdx || 0));
        var curActive = item.active ? item.ev._pageIndex : -1;
        INTERP_WIN.title.textContent = '事件解释器 - #' + item.id + (item.d.name ? '「' + item.d.name + '」' : '') + ' (' + item.x + ', ' + item.y + ')';

        INTERP_WIN.tabs.innerHTML = '';
        for (var i = 0; i < pages.length; i++) {
            (function(idx) {
                var isSel = idx === pi;
                var tb = makeMiniBtn('第' + (idx + 1) + '页' + (idx === curActive ? ' ◀' : ''), isSel ? '#0284c7' : '#164e63', '#fff', function() {
                    openEventInterpreter(item, idx);
                });
                tb.style.opacity = isSel ? '1' : '0.82';
                INTERP_WIN.tabs.appendChild(tb);
            })(i);
        }

        var page = pages[pi];
        if (!page) {
            INTERP_WIN.meta.textContent = '无页面数据';
            INTERP_WIN.listEl.textContent = '';
            INTERP_WIN.win.style.display = 'flex';
            return;
        }
        var why = pageCheck(item.ev, page);
        var trig = TRIGGERS[page.trigger] || '未知';
        INTERP_WIN.meta.textContent = '触发：' + trig + '    出现条件：' + (why.length ? '✗ ' + why.join('；') : '✓ 满足');

        INTERP_WIN.listEl.innerHTML = '';
        var cmds = page.list || [], plainLines = [];
        for (var j = 0; j < cmds.length; j++) {
            var c = cmds[j];
            var f = formatCmd(c);
            if (!f) continue;
            var ind = '';
            var d = Math.max(0, c.indent || 0);
            for (var sp = 0; sp < d; sp++) ind += '  ';
            plainLines.push(ind + f.txt);

            var row = document.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;gap:6px;padding:1px 0;color:' + f.col + ';';
            var span = document.createElement('span');
            span.textContent = ind + f.txt;
            span.style.flex = '1';
            row.appendChild(span);
            if (f.tp) {
                (function(tp) {
                    row.appendChild(makeMiniBtn('直达', '#7e22ce', '#fff', function() {
                        var dst = resolveTpTarget(tp);
                        if (!dst || !dst.mapId) { toast('无法解析传送目的地'); return; }
                        doTransfer(dst.mapId, dst.x, dst.y);
                    }));
                })(f.tp);
            }
            INTERP_WIN.listEl.appendChild(row);
        }
        if (!plainLines.length) {
            INTERP_WIN.listEl.textContent = '（该页没有任何事件指令）';
        }
        INTERP_WIN._state = { item: item, pi: pi, page: page, plain: plainLines.join('\n') };
        INTERP_WIN.win.style.display = 'flex';
    }

    function refreshInfo() {
        if (!MAPV.info) return;
        if (MAPV.sel === null) { MAPV.info.style.display = 'none'; MAPV.infoSig = ''; return; }
        var text = null, i, item = null, cell = null;
        if (MAPV.sel.charAt(0) === 'c') {
            var cells = (MAPV.base && MAPV.base.hidCells) || [];
            for (i = 0; i < cells.length; i++) {
                if (('c' + cells[i].x + '_' + cells[i].y) === MAPV.sel) { cell = cells[i]; text = describeCell(cell); break; }
            }
        } else {
            for (i = 0; i < MAPV.events.length; i++) {
                if (MAPV.events[i].key === MAPV.sel) { item = MAPV.events[i]; text = describeEvent(item); break; }
            }
        }
        if (text === null) { selectEvent(null); return; }
        if (MAPV.selIds && MAPV.selIds.indexOf(',') >= 0) {
            text += '\n（附近有 ' + MAPV.selIds.split(',').length + ' 个标记，再点一次切换）';
        }
        var swList = item ? collectEventSwitches(item) : [];
        var sig = MAPV.sel + '|' + text + '|' + (item ? (item.ev._erased ? 'E1' : 'E0') : 'C') + '|' +
            swList.map(function(s) { return (s.type === 'sw' ? s.id : s.ch) + ':' + (s.value ? 1 : 0); }).join(',');
        if (sig !== MAPV.infoSig) {
            MAPV.infoSig = sig;
            MAPV.infoText = text;
            var box = MAPV.info;
            box.innerHTML = '';
            box.style.pointerEvents = 'auto';

            // 标题行 + 关闭按钮
            var hdr = document.createElement('div');
            hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:5px;margin-bottom:5px;border-bottom:1px solid rgba(155,228,255,0.28);font-weight:bold;';
            var hTitle = document.createElement('span');
            hTitle.textContent = item ? ('事件 #' + item.id + (item.d.name ? '「' + item.d.name + '」' : '')) : ('隐藏路径 (' + cell.x + ', ' + cell.y + ')');
            var closeBtn = document.createElement('span');
            closeBtn.textContent = '×';
            closeBtn.title = '关闭';
            closeBtn.style.cssText = 'cursor:pointer;font-size:16px;line-height:1;padding:0 3px;opacity:0.85;';
            closeBtn.addEventListener('mousedown', stopEv, false);
            closeBtn.addEventListener('click', function(e) { stopEv(e); selectEvent(null); }, false);
            hdr.appendChild(hTitle);
            hdr.appendChild(closeBtn);
            box.appendChild(hdr);

            // 快捷操作按钮行：传送 / 消除或恢复 / 直达目的地
            var act = document.createElement('div');
            act.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;';
            var tx = item ? item.x : cell.x, ty = item ? item.y : cell.y;
            act.appendChild(makeMiniBtn('传送到此格', '#0e7490', '#fff', function() {
                doTransfer($gameMap.mapId(), tx, ty);
            }));
            if (item) {
                var erased = !!item.ev._erased;
                act.appendChild(makeMiniBtn(erased ? '恢复事件' : '临时消除事件', erased ? '#15803d' : '#9a3412', '#fff', function() {
                    item.ev._erased = !item.ev._erased;
                    if (item.ev.refresh) item.ev.refresh();
                    if ($gameMap.requestRefresh) $gameMap.requestRefresh();
                    MAPV.infoSig = '';
                    MAPV.dirty = true;
                    toast(item.ev._erased ? ('已临时消除事件 #' + item.id) : ('已恢复事件 #' + item.id));
                    refreshInfo();
                }));
                act.appendChild(makeMiniBtn('事件解释器', '#1d4ed8', '#fff', function() {
                    openEventInterpreter(item, item.active ? item.ev._pageIndex : 0);
                }));
                var tps = (item.an && item.an.tps) || [];
                var maxTp = Math.min(tps.length, 4);
                for (var t = 0; t < maxTp; t++) {
                    (function(tp, idx) {
                        var btnLabel = tps.length > 1 ? ('直达#' + (idx + 1)) : '直达目的地';
                        act.appendChild(makeMiniBtn(btnLabel, '#7e22ce', '#fff', function() {
                            var dst = resolveTpTarget(tp);
                            if (!dst || !dst.mapId) { toast('无法解析传送目的地'); return; }
                            doTransfer(dst.mapId, dst.x, dst.y);
                        }));
                    })(tps[t], t);
                }
            }
            box.appendChild(act);

            // 游戏内开关控制（仅当事件条件引用了开关/独立开关时显示）
            if (item && swList.length) {
                var swBox = document.createElement('div');
                swBox.style.cssText = 'margin-bottom:6px;padding:5px 7px;background:rgba(255,255,255,0.06);border:1px solid rgba(155,228,255,0.22);border-radius:4px;display:flex;flex-direction:column;gap:4px;';
                var swHdr = document.createElement('div');
                swHdr.style.cssText = 'font-size:11px;color:#9fdcf2;font-weight:bold;';
                swHdr.textContent = '开关控制（直接修改当前游戏状态）';
                swBox.appendChild(swHdr);
                swList.forEach(function(sw) {
                    var row = document.createElement('div');
                    row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;';
                    var lb = document.createElement('span');
                    lb.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
                    lb.textContent = sw.label;
                    var tg = makeMiniBtn(sw.value ? 'ON' : 'OFF', sw.value ? '#16a34a' : '#475569', '#fff', function() {
                        var next = !sw.value;
                        if (sw.type === 'sw') {
                            $gameSwitches.setValue(sw.id, next);
                        } else {
                            $gameSelfSwitches.setValue([$gameMap.mapId(), item.ev.eventId(), sw.ch], next);
                        }
                        if ($gameMap.requestRefresh) $gameMap.requestRefresh();
                        if (item.ev.refresh) item.ev.refresh();
                        MAPV.infoSig = '';
                        MAPV.dirty = true;
                        refreshInfo();
                    });
                    tg.style.minWidth = '42px';
                    row.appendChild(lb);
                    row.appendChild(tg);
                    swBox.appendChild(row);
                });
                box.appendChild(swBox);
            }

            // 详情文本
            var body = document.createElement('div');
            body.style.cssText = 'white-space:pre-wrap;word-break:break-all;font-size:11.5px;line-height:1.45;';
            body.textContent = text;
            box.appendChild(body);
        }
        MAPV.info.style.display = 'block';
        placeInfo();
    }

    function placeInfo() {
        var info = MAPV.info, L = MAPV.lay;
        if (!info || !L || !MAPV.root || info.style.display === 'none') return;
        var r = MAPV.root.getBoundingClientRect();
        var wc = MAPV.winCur || { x: 8, y: 8 };
        var winW = L.cw + 3, winH = L.ch + BAR_H + 3;
        var infoW = Math.min(340, info.offsetWidth || 280);
        if (wc.x + winW + 8 + infoW <= r.width) {
            info.style.left = (wc.x + winW + 8) + 'px';
            info.style.top = Math.max(6, Math.min(wc.y, r.height - 200)) + 'px';
        } else if (wc.x - 8 - infoW >= 0) {
            info.style.left = (wc.x - 8 - infoW) + 'px';
            info.style.top = Math.max(6, Math.min(wc.y, r.height - 200)) + 'px';
        } else {
            info.style.left = Math.max(6, Math.min(wc.x, r.width - infoW - 6)) + 'px';
            info.style.top = Math.min(wc.y + winH + 6, Math.max(6, r.height - 200)) + 'px';
        }
        info.style.bottom = 'auto';
    }

    function refreshTpList(force) {
        if (!MAPV.tpPanel || !MAPV.tpOpen) return;
        var list = collectEvents().filter(function(it) { return it.cls === 'tp'; });
        list.sort(function(a, b) { return a.id - b.id; });
        var sig = list.map(function(it) { return it.id + ':' + it.x + ',' + it.y + ':' + (it.active ? 1 : 0); }).join('|');
        if (!force && sig === MAPV.tpSig) return;
        MAPV.tpSig = sig;
        MAPV.tpPanel.innerHTML = '';
        var hdr = document.createElement('div');
        hdr.style.cssText = 'padding:3px 10px 6px;font-weight:bold;border-bottom:1px solid rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;';
        hdr.textContent = '传送点列表 (' + list.length + ')';
        var cls = document.createElement('span');
        cls.textContent = '×';
        cls.style.cssText = 'cursor:pointer;padding:0 4px;font-size:15px;opacity:0.8;';
        cls.addEventListener('click', function() {
            MAPV.tpOpen = false;
            MAPV.tpPanel.style.display = 'none';
        }, false);
        hdr.appendChild(cls);
        MAPV.tpPanel.appendChild(hdr);
        if (!list.length) {
            var empty = document.createElement('div');
            empty.style.cssText = 'padding:10px;opacity:0.75;';
            empty.textContent = '当前地图没有传送点';
            MAPV.tpPanel.appendChild(empty);
            return;
        }
        list.forEach(function(it) {
            var row = document.createElement('div');
            row.style.cssText = 'padding:5px 10px;cursor:pointer;display:flex;flex-direction:column;gap:3px;border-bottom:1px solid rgba(255,255,255,0.08);';
            row.addEventListener('mouseenter', function() { row.style.background = 'rgba(255,255,255,0.12)'; }, false);
            row.addEventListener('mouseleave', function() { row.style.background = 'transparent'; }, false);
            var top = document.createElement('div');
            top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;';
            var left = document.createElement('div');
            left.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;';
            var badge = document.createElement('span');
            badge.textContent = String(it.id);
            badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 3px;flex-shrink:0;' +
                'border-radius:50%;background:' + COL_EV_BG + ';color:' + COL_EV_TXT + ';border:2px solid ' + COL_TP_RING + ';font-size:10px;font-weight:bold;';
            var nm = document.createElement('span');
            nm.textContent = (it.d.name || '传送点') + ' (' + it.x + ',' + it.y + ')' + (it.active ? '' : ' [未出现]');
            nm.style.cssText = 'font-weight:bold;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:' + (it.active ? '1' : '0.65') + ';';
            left.appendChild(badge); left.appendChild(nm);

            var btns = document.createElement('div');
            btns.style.cssText = 'display:flex;gap:4px;flex-shrink:0;';
            btns.appendChild(makeMiniBtn('到此', '#0e7490', '#fff', function() {
                doTransfer($gameMap.mapId(), it.x, it.y);
            }));
            if (it.an.tps.length) {
                btns.appendChild(makeMiniBtn('直达', '#7e22ce', '#fff', function() {
                    var dst = resolveTpTarget(it.an.tps[0]);
                    if (!dst || !dst.mapId) { toast('无法解析传送目的地'); return; }
                    doTransfer(dst.mapId, dst.x, dst.y);
                }));
            }
            top.appendChild(left);
            top.appendChild(btns);
            row.appendChild(top);
            if (it.an.tps.length) {
                var dst = document.createElement('div');
                dst.style.cssText = 'font-size:11px;opacity:0.8;padding-left:24px;';
                dst.textContent = tpText(it.an.tps[0]);
                row.appendChild(dst);
            }
            row.addEventListener('click', function() {
                MAPV.sel = it.key; MAPV.selIds = it.key; MAPV.selIdx = 0; MAPV.infoText = ''; MAPV.infoSig = '';
                centerOnTile(it.x, it.y);
                MAPV.dirty = true;
                refreshInfo();
            }, false);
            MAPV.tpPanel.appendChild(row);
        });
    }

    //---- 布局与偏移 ----------------------------------------------------------
    function computeLayout(rect) {
        var W = MAPV.base.w, H = MAPV.base.h, s = MAPV.tileSize;
        var maxVW = Math.max(80, Math.floor(rect.width) - 12);
        var maxVH = Math.max(60, Math.floor(rect.height - BAR_H - 56));
        var vw = Math.min(Math.max(140, Math.ceil(W * s)), maxVW);
        var vh = Math.min(Math.ceil(H * s), maxVH);
        return { s: s, vx: 0, vy: 0, vw: vw, vh: vh, cw: vw, ch: vh, mx: 0, my: 0, mw: W * s, mh: H * s };
    }
    function clampOff(L, ox, oy) {
        ox = L.mw <= L.vw ? (L.vw - L.mw) / 2 : Math.max(L.vw - L.mw, Math.min(0, ox));
        oy = L.mh <= L.vh ? 0 : Math.max(L.vh - L.mh, Math.min(0, oy));
        return [ox, oy];
    }
    function syncOffset() {
        var L = MAPV.lay;
        if (!L) return;
        var c = clampOff(L, MAPV.ox, MAPV.oy);
        MAPV.ox = c[0]; MAPV.oy = c[1];
        L.mx = MAPV.ox; L.my = MAPV.oy;
    }
    function setOffset(ox, oy) {
        MAPV.ox = ox; MAPV.oy = oy;
        syncOffset();
        MAPV.dirty = true;
    }
    function centerOnTile(tx, ty) {
        var L = MAPV.lay;
        if (!L) return;
        setOffset(L.vw / 2 - (tx + 0.5) * L.s, L.vh / 2 - (ty + 0.5) * L.s);
    }

    function applyLayout(rect) {
        var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
        var key = MAPV.base.w + 'x' + MAPV.base.h + '@' + Math.round(rect.width) + 'x' + Math.round(rect.height) +
            '/' + dpr + '/s' + MAPV.tileSize;
        if (key === MAPV.layKey && MAPV.lay) return;
        var L = computeLayout(rect);
        MAPV.lay = L; MAPV.layKey = key; MAPV.dpr = dpr;
        if (MAPV.centerPlayer) {
            MAPV.centerPlayer = false;
            try {
                centerOnTile($gamePlayer.x, $gamePlayer.y);
            } catch (e) { MAPV.ox = 0; MAPV.oy = 0; }
        }
        syncOffset();
        MAPV.canvas.style.width = L.cw + 'px';
        MAPV.canvas.style.height = L.ch + 'px';
        MAPV.canvas.width = Math.round(L.cw * dpr);
        MAPV.canvas.height = Math.round(L.ch * dpr);
        MAPV.dirty = true;
    }

    function placeWin(rect) {
        var L = MAPV.lay;
        if (!L || !MAPV.win) return;
        var p = MAPV.winPos || { x: 8, y: 8 };
        var winW = L.cw + 3, winH = L.ch + BAR_H + 3;
        var x = Math.max(0, Math.min(p.x, rect.width - winW));
        var y = Math.max(0, Math.min(p.y, rect.height - winH));
        MAPV.winCur = { x: Math.round(x), y: Math.round(y) };
        MAPV.win.style.left = MAPV.winCur.x + 'px';
        MAPV.win.style.top = MAPV.winCur.y + 'px';
        if (MAPV.hdrTitle) {
            var t = '⠿ ' + mapTitle();
            if (t !== MAPV.lastTitle) {
                MAPV.lastTitle = t;
                MAPV.hdrTitle.textContent = t;
            }
        }
    }

    function placeRoot(rect) {
        var k = Math.round(rect.left) + ',' + Math.round(rect.top) + ',' + Math.round(rect.width) + ',' + Math.round(rect.height);
        if (k !== MAPV.rectKey) {
            MAPV.rectKey = k;
            MAPV.root.style.left = Math.round(rect.left) + 'px';
            MAPV.root.style.top = Math.round(rect.top) + 'px';
            MAPV.root.style.width = Math.round(rect.width) + 'px';
            MAPV.root.style.height = Math.round(rect.height) + 'px';
        }
        placeWin(rect);
    }

    //---- 绘制（MTool 风格）---------------------------------------------------
    function redraw() {
        var b = MAPV.base, L = MAPV.lay, ctx = MAPV.ctx;
        if (!b || !L || !ctx) return;
        var dpr = MAPV.dpr || 1, s = L.s, w = b.w, h = b.h;
        var tx0 = Math.max(0, Math.floor(-L.mx / s));
        var ty0 = Math.max(0, Math.floor(-L.my / s));
        var tx1 = Math.min(w, Math.ceil((L.vw - L.mx) / s));
        var ty1 = Math.min(h, Math.ceil((L.vh - L.my) / s));

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, L.cw, L.ch);

        // 1. 地图底色衬底与不可通行方块（先画底色和方块，再画网格线，让相邻不可通行格也有清晰分隔）
        ctx.save();
        ctx.globalAlpha = MAPV.opacity;
        ctx.fillStyle = COL_BG_TINT;
        ctx.fillRect(0, 0, L.cw, L.ch);

        var mask = b.passMask, x, y, m, px, py;
        ctx.fillStyle = COL_BLOCK;
        for (y = ty0; y < ty1; y++) {
            for (x = tx0; x < tx1; x++) {
                if (mask[y * w + x] === 0) {
                    ctx.fillRect(L.mx + x * s, L.my + y * s, s, s);
                }
            }
        }

        // 细白网格线（叠在底色和不可通行方块之上，还原 MTool 网格质感）
        ctx.strokeStyle = COL_GRID;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var gx = tx0; gx <= tx1; gx++) {
            var xline = Math.round(L.mx + gx * s) + 0.5;
            ctx.moveTo(xline, Math.max(0, L.my + ty0 * s));
            ctx.lineTo(xline, Math.min(L.ch, L.my + ty1 * s));
        }
        for (var gy = ty0; gy <= ty1; gy++) {
            var yline = Math.round(L.my + gy * s) + 0.5;
            ctx.moveTo(Math.max(0, L.mx + tx0 * s), yline);
            ctx.lineTo(Math.min(L.cw, L.mx + tx1 * s), yline);
        }
        ctx.stroke();

        // 2. 方向通行边线（单向/薄墙深藏青色边框）
        ctx.strokeStyle = COL_WALL;
        ctx.lineWidth = Math.max(1.5, Math.min(2.6, s * 0.13));
        ctx.beginPath();
        for (y = ty0; y < ty1; y++) {
            for (x = tx0; x < tx1; x++) {
                m = mask[y * w + x];
                if (m === 0) continue;
                px = L.mx + x * s; py = L.my + y * s;
                // bit0=下(2), bit1=左(4), bit2=右(6), bit3=上(8)
                if (!(m & 1)) { ctx.moveTo(px, py + s); ctx.lineTo(px + s, py + s); }
                if (!(m & 2)) { ctx.moveTo(px, py); ctx.lineTo(px, py + s); }
                if (!(m & 4)) { ctx.moveTo(px + s, py); ctx.lineTo(px + s, py + s); }
                if (!(m & 8)) { ctx.moveTo(px, py); ctx.lineTo(px + s, py); }
            }
        }
        ctx.stroke();
        ctx.restore();

        // 3. 可能的隐藏路径（薄墙格子 + 穿墙事件，橙色方块，始终不透明）
        var cells = b.hidCells || [], i;
        ctx.fillStyle = COL_HID;
        for (i = 0; i < cells.length; i++) {
            var hc = cells[i];
            if (hc.x < tx0 || hc.x >= tx1 || hc.y < ty0 || hc.y >= ty1) continue;
            ctx.fillRect(L.mx + hc.x * s, L.my + hc.y * s, s, s);
        }
        var list = collectEvents();
        for (i = 0; i < list.length; i++) {
            if (list[i].cls !== 'hid') continue;
            var he = list[i];
            if (he.x < tx0 || he.x >= tx1 || he.y < ty0 || he.y >= ty1) continue;
            ctx.save();
            ctx.globalAlpha = he.active ? 0.92 : 0.65;
            ctx.fillStyle = COL_HID;
            ctx.fillRect(L.mx + he.x * s, L.my + he.y * s, s, s);
            ctx.restore();
        }

        // 4. 玩家当前位置（MTool 风格：亮绿边框 + 半透明绿心）
        var plx = $gamePlayer.x, ply = $gamePlayer.y;
        var pbx = L.mx + plx * s, pby = L.my + ply * s;
        ctx.fillStyle = COL_PLAYER_FILL;
        ctx.fillRect(pbx, pby, s, s);
        ctx.strokeStyle = COL_PLAYER;
        ctx.lineWidth = Math.max(1.8, Math.min(2.6, s * 0.14));
        ctx.strokeRect(pbx + 1, pby + 1, Math.max(1, s - 2), Math.max(1, s - 2));

        // 5. 事件圆标 + 事件 ID 数字（全不透明清晰显示；普通事件=浅灰圆，传送点=浅灰圆+紫圈）
        var r = Math.max(4, Math.min(s * 0.43, 12.5));
        var showId = s >= 10;
        var fs = Math.max(7, Math.floor(r * 1.18));
        ctx.font = 'bold ' + fs + 'px "Microsoft YaHei",Arial,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ['ev', 'hid', 'tp'].forEach(function(cls) {
            for (var j = 0; j < list.length; j++) {
                var it = list[j];
                if (it.cls !== cls) continue;
                var rx = (typeof it.rx === 'number') ? it.rx : it.x;
                var ry = (typeof it.ry === 'number') ? it.ry : it.y;
                if (rx + 1 < tx0 || rx > tx1 || ry + 1 < ty0 || ry > ty1) continue;
                var cx = L.mx + (rx + 0.5) * s;
                var cy = L.my + (ry + 0.5) * s;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.fillStyle = it.active ? COL_EV_BG : COL_EV_INACT;
                ctx.fill();
                if (cls === 'tp') {
                    ctx.lineWidth = Math.max(1.6, Math.min(2.4, s * 0.13));
                    ctx.strokeStyle = COL_TP_RING;
                    ctx.stroke();
                }
                if (showId) {
                    ctx.fillStyle = COL_EV_TXT;
                    ctx.fillText(String(it.id), cx, cy + 0.5, r * 1.82);
                }
            }
        });
        ctx.textAlign = 'left';

        // 6. 鼠标悬停格子白框（MTool 效果）
        if (MAPV.hover) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(L.mx + MAPV.hover.x * s + 0.9, L.my + MAPV.hover.y * s + 0.9, s - 1.8, s - 1.8);
        }

        // 7. 选中的事件/薄墙高亮白框
        if (MAPV.sel !== null) {
            var sx = null, sy = null;
            if (MAPV.sel.charAt(0) === 'c') {
                for (i = 0; i < cells.length; i++) {
                    if (('c' + cells[i].x + '_' + cells[i].y) === MAPV.sel) { sx = cells[i].x; sy = cells[i].y; break; }
                }
            } else {
                for (i = 0; i < list.length; i++) {
                    if (list[i].key === MAPV.sel) { sx = list[i].x; sy = list[i].y; break; }
                }
            }
            if (sx !== null) {
                ctx.strokeStyle = '#fef08a';
                ctx.lineWidth = 2.2;
                ctx.strokeRect(L.mx + sx * s - 0.5, L.my + sy * s - 0.5, s + 1, s + 1);
            }
        }

        // 8. 更新左下角 Pos 坐标
        if (MAPV.posEl) {
            var pxShow = MAPV.hover ? MAPV.hover.x : plx;
            var pyShow = MAPV.hover ? MAPV.hover.y : ply;
            var ptxt = 'Pos: ' + pxShow + ',' + pyShow;
            if (ptxt !== MAPV.lastPosText) {
                MAPV.lastPosText = ptxt;
                MAPV.posEl.textContent = ptxt;
            }
        }

        MAPV.dirty = false;
        refreshInfo();
        if (MAPV.tpOpen) refreshTpList(false);
    }

    function hideMap() {
        if (MAPV.root && MAPV.shown) { MAPV.root.style.display = 'none'; MAPV.shown = false; }
    }

    function mapTick() {
        if (!MAPV.on || !mapSceneActive()) { hideMap(); return; }
        if (!ensureMapDom()) return;
        var rect = gameCanvasRect();
        if (!rect) { hideMap(); return; }
        var key = $gameMap.mapId() + ':' + $gameMap.tilesetId() + ':' + $gameMap.width() + 'x' + $gameMap.height();
        if (!MAPV.base || MAPV.base.key !== key) startBase(key);
        applyLayout(rect);
        placeRoot(rect);
        if (!MAPV.shown) { MAPV.root.style.display = 'block'; MAPV.shown = true; MAPV.dirty = true; }
        MAPV.frame++;
        if (MAPV.dirty || MAPV.frame % 6 === 0) redraw();
    }

    var _smUpdate = SceneManager.update;
    SceneManager.update = function() {
        _smUpdate.apply(this, arguments);
        if (MAPV.on) {
            try { mapTick(); } catch (e) {
                if (!MAPV.errored) { MAPV.errored = true; console.error('[QuickSaveLoad] 地图叠加层出错', e); }
            }
        } else if (MAPV.shown) {
            hideMap();
        }
    };

    QSL.mapView = MAPV;
    QSL.opacityDown = function() {
        if (!MAPV.on || !MAPV.shown) return false;
        setMapOpacity(MAPV.opacity - 0.05, true);
        return true;
    };
    QSL.opacityUp = function() {
        if (!MAPV.on || !MAPV.shown) return false;
        setMapOpacity(MAPV.opacity + 0.05, true);
        return true;
    };
    QSL.toggleMap = function() {
        var scene = SceneManager._scene;
        if (!scene || !sceneIs(scene, Scene_Map) || !inGame()) {
            if (MAPV.on) {
                MAPV.on = false; hideMap(); toast('地图已关闭');
                return true;
            }
            toast('只能在地图上使用'); buzzer();
            return false;
        }
        MAPV.on = !MAPV.on;
        MAPV.errored = false;
        if (MAPV.on) { MAPV.dirty = true; try { mapTick(); } catch (e) { console.error('[QuickSaveLoad]', e); } }
        else { hideMap(); }
        return true;
    };

    //-------------------------------------------------------------------------
    // 按键监听（独立于 Input，不受其它按键插件影响）
    //-------------------------------------------------------------------------
    function onKeyDown(e) {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
        var code = e.keyCode;
        var fn = null;
        if (code === cfg.saveKey) fn = QSL.openSave;
        else if (code === cfg.loadKey) fn = QSL.openLoad;
        else if (code === cfg.menuKey) fn = QSL.openMenu;
        else if (code === cfg.itemKey) fn = QSL.openItem;
        else if (code === cfg.victoryKey) fn = QSL.winBattle;
        else if (code === cfg.mapKey) fn = QSL.toggleMap;
        else if (code === 219 || e.code === 'BracketLeft') fn = QSL.opacityDown;
        else if (code === 221 || e.code === 'BracketRight') fn = QSL.opacityUp;
        else return;
        // 在输入框里打字时，字母/数字键不触发热键（F1~F12 仍然可用）
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable) &&
            (code < 112 || code > 123)) return;
        try {
            var handled = fn();
            if (handled) {
                e.preventDefault();
                if (e.stopPropagation) e.stopPropagation();
            }
        } catch (err) {
            console.error('[QuickSaveLoad]', err);
        }
    }
    document.addEventListener('keydown', onKeyDown, true);

    console.log('[QuickSaveLoad] 已加载 v' + QSL.version +
        '：存档=' + cfg.saveKey + ' 读档=' + cfg.loadKey +
        ' 菜单=' + cfg.menuKey + ' 物品=' + cfg.itemKey +
        ' 胜利=' + cfg.victoryKey + ' 地图=' + cfg.mapKey + '（透明度 ' + cfg.mapOpacity + '）');
})();
