//=============================================================================
// QuickSaveLoad.js  v1.5.0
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
 * @desc 地图底图不透明度的初始值，0.2~1，越小越透明（只影响背景地图，标记和文字不变）。默认 0.65。游戏里用 [ ] 键、Shift+滚轮或 +/- 按钮调过之后，以调过的为准（会记住）。
 * @default 0.65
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
 *   M   开/关地图叠加层（只在地图上）：在画面左上角显示当前整张地图的
 *       缩略图（底图可调透明度），并标出玩家和各类事件，不影响继续操作游戏。
 *       标记颜色：绿色圆点=玩家；蓝色方块=普通事件；紫色方块=传送点（任意一页有
 *       「场所移动」指令）；橙色=可能的隐藏路径（橙色方块=事件让玩家穿墙且没关；
 *       橙色圆点=「薄墙」：一格看得见的障碍，一侧是你能走到的区域，另一侧是走不过去的
 *       一小片空地，且本图没有传送事件通到那里）。
 *       方块实心=当前出现，空心=当前未出现（页面条件不满足或被擦除）。
 *       点击标记查看详情：类别、名字、ID、坐标、触发方式、当前第几页/共几页、每页出现
 *       条件是否满足、传送目的地。同一处有多个标记时再点一次切换，点空白处关闭详情。
 *       叠加层上的点击不会传给游戏。进入战斗/菜单时自动隐藏，回到地图后继续显示。
 *   [ ] 地图开着时调透明度：[ 更透明，] 更不透明（每次 0.05，范围 0.2~1）。
 *       只有背景地图变透明，玩家/事件标记、标题栏、图例、详情框始终完全不透明。
 *       也可以 Shift+滚轮，或点第二行右边“透明”后面的 － / ＋；点中间的百分数恢复默认。
 *       调好的值会记住，下次打开游戏还是这个值。
 *   移动：按住标题栏拖动整个地图窗口；位置会记住，超出画面会自动夹回可见范围。
 *   缩放：鼠标在地图上滚轮（以鼠标位置为中心，向上放大、向下缩小），
 *       或点第一行的 － / ＋；点中间的百分数把缩放恢复成 100%。
 *       放大后在地图内容上按住左键拖动可以平移；点“复位”恢复缩放和窗口位置。
 *       点击标记看详情在缩放和平移后仍然有效（点的是屏幕上看到的那个标记）。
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
        mapOpacity: parseOpacity(params['MapOpacity'], 0.65),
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
        version: '1.5.0', config: cfg, forcing: false, forcingMenu: false,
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
    // 地图叠加层（按 MapKey 开关）：显示当前地图缩略图和事件标记（可拖动、缩放，底图透明度可调）
    // 用 DOM canvas 盖在游戏画面上，不属于任何场景，MV / MZ 通用。
    //-------------------------------------------------------------------------
    var MAPV = {
        on: false, shown: false, root: null, canvas: null, ctx: null, info: null,
        base: null, frame: 0, dirty: true, sel: null, selIds: '', selIdx: 0,
        lay: null, layKey: '', infoText: '', downIn: false, events: [],
        ox: 0, oy: 0, cur: null, drag: null, suppress: false, centerPlayer: true
    };
    var OPACITY_KEY = 'QuickSaveLoad.mapOpacity';
    var POS_KEY = 'QuickSaveLoad.mapPos';
    var ZOOM_KEY = 'QuickSaveLoad.mapZoom';
    var ZMIN = 0.25, ZMAX = 16, ZSTEP = 1.25;
    function loadOpacity() {
        try {
            var v = window.localStorage.getItem(OPACITY_KEY);
            if (v !== null && v !== '') return parseOpacity(v, cfg.mapOpacity);
        } catch (e) { /* ignore */ }
        return cfg.mapOpacity;
    }
    function loadZoom() {
        try {
            var z = parseFloat(window.localStorage.getItem(ZOOM_KEY));
            if (isFinite(z)) return Math.max(ZMIN, Math.min(ZMAX, z));
        } catch (e) { /* ignore */ }
        return 1;
    }
    function loadPos() {
        try {
            var o = JSON.parse(window.localStorage.getItem(POS_KEY));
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
    MAPV.zoom = loadZoom();      // 相对于默认大小（“适合画面”）的倍数，1 = 100%
    MAPV.pos = loadPos();        // 窗口左上角相对游戏画面左上角的像素位置；null = 默认位置
    var TILE_PX = 48;   // 默认图块边长（MV 固定 48；MZ 可能不同，实际用 $gameMap.tileWidth()）
    var COLOR_PASS = '#46586b', COLOR_BLOCK = '#232b34', COLOR_BORDER = 'rgba(255,255,255,0.55)';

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
        // 场景还没 start（地图数据/图块还在加载、正在传送）时不画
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
    function hitBtn(p) {
        var B = MAPV.btn, L = MAPV.lay;
        if (!B || !L || p.y >= L.headH) return null;
        for (var k in B) {
            var bx = B[k];
            if (bx && p.x >= bx[0] && p.x <= bx[0] + bx[2] && p.y >= bx[1] && p.y <= bx[1] + bx[3]) return k;
        }
        return null;
    }
    function inView(p) {
        var L = MAPV.lay;
        return !!L && p.x >= L.vx && p.x <= L.vx + L.vw && p.y >= L.vy && p.y <= L.vy + L.vh;
    }

    function ensureMapDom() {
        if (MAPV.root) return true;
        if (!document.body) return false;
        var root = document.createElement('div');
        root.id = 'qsl-map-root';
        // 注意：根节点不设 opacity。透明度只作用在画布里的底图上，标记和文字始终不透明。
        root.style.cssText = 'position:fixed;left:0;top:0;z-index:99990;pointer-events:none;display:none;';
        var cv = document.createElement('canvas');
        cv.id = 'qsl-map-canvas';
        cv.style.cssText = 'display:block;pointer-events:auto;cursor:grab;';
        var info = document.createElement('div');
        info.id = 'qsl-map-info';
        info.style.cssText = 'display:none;pointer-events:auto;position:absolute;left:0;top:100%;margin-top:3px;padding:5px 8px;' +
            'background:rgba(0,0,0,0.8);color:#fff;white-space:pre-wrap;word-break:break-all;' +
            'border-radius:4px;line-height:1.4;box-sizing:border-box;' +
            'font-family:"Microsoft YaHei","PingFang SC",sans-serif;';
        root.appendChild(cv);
        root.appendChild(info);
        // 点在叠加层上的操作不要传给游戏（游戏的鼠标/触摸监听挂在 document 上）
        ['mousedown', 'pointerdown', 'touchstart', 'touchmove', 'touchend', 'touchcancel',
         'wheel', 'contextmenu', 'dblclick'].forEach(function(n) { root.addEventListener(n, stopEv, false); });
        root.addEventListener('mousedown', function(e) { MAPV.downIn = true; stopEv(e); }, false);
        root.addEventListener('mouseup', function(e) {
            // 只吃掉“在叠加层上按下、又在叠加层上松开”的那一次，避免游戏里按键状态卡住
            if (MAPV.downIn) { MAPV.downIn = false; stopEv(e); }
        }, false);
        root.addEventListener('pointerup', function(e) { stopEv(e); }, false);
        window.addEventListener('mouseup', function() { MAPV.downIn = false; }, false);
        cv.addEventListener('click', onMapClick, false);
        cv.addEventListener('wheel', function(e) {
            var d = e.deltaY || e.deltaX;
            if (d) {
                if (e.shiftKey) {
                    // Shift+滚轮：调透明度（向上更不透明，向下更透明）
                    setMapOpacity(MAPV.opacity + (d < 0 ? 0.05 : -0.05), true);
                } else {
                    // 滚轮：以鼠标位置为中心缩放（向上放大，向下缩小）
                    var p = localXY(e);
                    zoomBy(Math.pow(1.0018, -Math.max(-300, Math.min(300, d))), p.x, p.y);
                }
            }
            if (e.preventDefault) e.preventDefault();
        }, false);
        // 拖动：按住标题栏拖整个窗口；按住地图内容拖动平移（放大后查看）
        cv.addEventListener('mousedown', function(e) {
            if (e.button !== 0 || !MAPV.lay) return;
            var p = localXY(e), L = MAPV.lay, d = null;
            if (p.y < L.headH) {
                if (!hitBtn(p)) d = { mode: 'win', px: MAPV.cur ? MAPV.cur.x : 0, py: MAPV.cur ? MAPV.cur.y : 0 };
            } else if (inView(p)) {
                d = { mode: 'pan', px: MAPV.ox, py: MAPV.oy };
            }
            if (d) { d.sx = e.clientX; d.sy = e.clientY; d.moved = false; MAPV.drag = d; }
            if (e.preventDefault) e.preventDefault();
        }, false);
        cv.addEventListener('mousemove', function(e) {
            if (MAPV.drag) return;
            var p = localXY(e);
            cv.style.cursor = p.y < MAPV.lay.headH ? (hitBtn(p) ? 'pointer' : 'move') : 'grab';
        }, false);
        window.addEventListener('mousemove', onDragMove, true);
        window.addEventListener('mouseup', onDragEnd, true);
        info.addEventListener('click', function() { selectEvent(null); }, false);
        document.body.appendChild(root);
        MAPV.root = root; MAPV.canvas = cv; MAPV.ctx = cv.getContext('2d'); MAPV.info = info;
        return !!MAPV.ctx;
    }

    function onDragMove(e) {
        var d = MAPV.drag;
        if (!d) return;
        var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
        if (!d.moved && dx * dx + dy * dy < 16) return;
        d.moved = true;
        if (d.mode === 'pan') {
            setOffset(d.px + dx, d.py + dy);
            MAPV.canvas.style.cursor = 'grabbing';
        } else {
            MAPV.pos = { x: d.px + dx, y: d.py + dy };
            var rect = gameCanvasRect();
            if (rect && MAPV.lay) placeRoot(rect);
            MAPV.canvas.style.cursor = 'move';
        }
    }

    function onDragEnd() {
        var d = MAPV.drag;
        if (!d) return;
        MAPV.drag = null;
        if (d.moved) {
            MAPV.suppress = true;                      // 拖动结束时随后的 click 不当作点击标记
            setTimeout(function() { MAPV.suppress = false; }, 80);
            if (d.mode === 'win') { if (MAPV.cur) MAPV.pos = { x: MAPV.cur.x, y: MAPV.cur.y }; savePos(); }
        }
        if (MAPV.canvas) MAPV.canvas.style.cursor = d.mode === 'win' ? 'move' : 'grab';
    }

    //---- 底图 ----------------------------------------------------------------
    function bmDrawable(bm) {
        if (!bm) return null;
        try {
            var im = bm._image;
            if (im && (im.naturalWidth || im.width) && im.complete !== false) return im;
            var c = bm.canvas || bm._canvas;
            if (c && c.width > 1 && c.height > 1) return c;
        } catch (e) { /* ignore */ }
        return null;
    }
    function srcW(s) { return s.naturalWidth || s.width; }
    function srcH(s) { return s.naturalHeight || s.height; }

    function startBase(key) {
        var b = { key: key, w: $gameMap.width(), h: $gameMap.height(), phase: 'wait', row: 0, tw: TILE_PX, th: TILE_PX,
                  t0: Date.now(), bitmaps: [], sources: [], flags: [], data: $dataMap.data };
        try {
            if ($gameMap.tileWidth) b.tw = $gameMap.tileWidth() || TILE_PX;
            if ($gameMap.tileHeight) b.th = $gameMap.tileHeight() || TILE_PX;
            var ts = $gameMap.tileset ? $gameMap.tileset() : null;
            var names = (ts && ts.tilesetNames) || [];
            b.flags = (ts && ts.flags) || [];
            for (var i = 0; i < 9; i++) {
                b.bitmaps[i] = null;
                if (names[i]) {
                    try { b.bitmaps[i] = ImageManager.loadTileset(names[i]); } catch (e1) { b.bitmaps[i] = null; }
                }
            }
        } catch (e) { console.warn('[QuickSaveLoad] 读取图块集失败', e); }
        var rt = Math.floor(Math.min(b.tw, Math.sqrt(16000000 / Math.max(1, b.w * b.h)), 4096 / Math.max(b.w, b.h)));
        b.rt = Math.max(4, rt);
        b.canvas = document.createElement('canvas');
        b.canvas.width = b.w * b.rt; b.canvas.height = b.h * b.rt;
        b.ctx = b.canvas.getContext('2d');
        b.pass = new Uint8Array(b.w * b.h);
        // 先画“底色格子”：可通行 / 不可通行，图块加载完再逐行覆盖
        for (var y = 0; y < b.h; y++) {
            for (var x = 0; x < b.w; x++) {
                var p = true;
                try { p = !!$gameMap.checkPassage(x, y, 0x0f); } catch (e2) { p = true; }
                b.pass[y * b.w + x] = p ? 1 : 0;
                b.ctx.fillStyle = p ? COLOR_PASS : COLOR_BLOCK;
                b.ctx.fillRect(x * b.rt, y * b.rt, b.rt, b.rt);
            }
        }
        try { analyzeMap(b); } catch (e3) { console.warn('[QuickSaveLoad] 地图分析失败', e3); b.an = b.an || {}; b.hidCells = []; }
        MAPV.base = b;
        MAPV.dirty = true;
        MAPV.layKey = '';
        MAPV.centerPlayer = true;   // 换图/首次：放大时先把玩家放在窗口中央
        MAPV.ox = 0; MAPV.oy = 0;
        selectEvent(null);
    }

    function bitmapsSettled(b) {
        for (var i = 0; i < 9; i++) {
            var bm = b.bitmaps[i];
            if (!bm) continue;
            var err = false;
            try { err = bm.isError && bm.isError(); } catch (e) { err = false; }
            if (err) continue;
            var ready = true;
            try { ready = bm.isReady(); } catch (e2) { ready = true; }
            if (!ready) return false;
        }
        return true;
    }

    function drawQuad(ctx, src, sx, sy, sw, sh, dx, dy, dw, dh) {
        if (!src || sx < 0 || sy < 0 || sx + sw > srcW(src) || sy + sh > srcH(src)) return false;
        ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
        return true;
    }

    function drawNormalTile(b, id, dx, dy) {
        var set = (id >= 1536 && id < 2048) ? 4 : 5 + Math.floor(id / 256);
        var sx = (Math.floor(id / 128) % 2 * 8 + id % 8) * b.tw;
        var sy = (Math.floor(id % 256 / 8) % 16) * b.th;
        return drawQuad(b.ctx, b.sources[set], sx, sy, b.tw, b.th, dx, dy, b.rt, b.rt);
    }

    function drawAutoTile(b, id, dx, dy) {
        if (typeof Tilemap === 'undefined' || !Tilemap.FLOOR_AUTOTILE_TABLE) return false;
        var table = Tilemap.FLOOR_AUTOTILE_TABLE;
        var kind = Math.floor((id - 2048) / 48);
        var shape = (id - 2048) % 48;
        var tx = kind % 8, ty = Math.floor(kind / 8);
        var bx = 0, by = 0, set = 0;
        if (id < 2816) {                       // A1：水面/瀑布，取第 0 帧
            set = 0;
            if (kind === 0) { bx = 0; by = 0; }
            else if (kind === 1) { bx = 0; by = 3; }
            else if (kind === 2) { bx = 6; by = 0; }
            else if (kind === 3) { bx = 6; by = 3; }
            else {
                bx = Math.floor(tx / 4) * 8;
                by = ty * 6 + Math.floor(tx / 2) % 2 * 3;
                if (kind % 2 === 0) { /* 水面第 0 帧 */ }
                else { bx += 6; table = Tilemap.WATERFALL_AUTOTILE_TABLE || table; }
            }
        } else if (id < 4352) {                // A2：地面
            set = 1; bx = tx * 2; by = (ty - 2) * 3;
        } else if (id < 5888) {                // A3：建筑外墙
            set = 2; bx = tx * 2; by = (ty - 6) * 2;
            table = Tilemap.WALL_AUTOTILE_TABLE || table;
        } else {                               // A4：墙/顶
            set = 3; bx = tx * 2;
            by = Math.floor((ty - 10) * 2.5 + (ty % 2 === 1 ? 0.5 : 0));
            if (ty % 2 === 1) table = Tilemap.WALL_AUTOTILE_TABLE || table;
        }
        var t = table[shape];
        var src = b.sources[set];
        if (!t || !src) return false;
        var w1 = b.tw / 2, h1 = b.th / 2, dw = b.rt / 2, dh = b.rt / 2, ok = false;
        for (var i = 0; i < 4; i++) {
            var sx = (bx * 2 + t[i][0]) * w1;
            var sy = (by * 2 + t[i][1]) * h1;
            if (drawQuad(b.ctx, src, sx, sy, w1, h1, dx + (i % 2) * dw, dy + Math.floor(i / 2) * dh, dw, dh)) ok = true;
        }
        return ok;
    }

    function renderTileCell(b, x, y) {
        var w = b.w, h = b.h, data = b.data, rt = b.rt, ctx = b.ctx;
        var dx = x * rt, dy = y * rt;
        ctx.fillStyle = '#000';
        ctx.fillRect(dx, dy, rt, rt);
        var wanted = 0, drawn = 0;
        for (var pass = 0; pass < 2; pass++) {
            for (var z = 0; z < 4; z++) {
                var id = data[(z * h + y) * w + x] || 0;
                if (id <= 0 || id >= 8192) continue;
                var higher = !!(b.flags[id] & 0x10);
                if ((pass === 1) !== higher) continue;
                wanted++;
                var ok = false;
                try { ok = id >= 2048 ? drawAutoTile(b, id, dx, dy) : drawNormalTile(b, id, dx, dy); } catch (e) { ok = false; }
                if (ok) drawn++;
            }
        }
        if (wanted > 0 && drawn === 0) {
            // 一块都画不出来：用底色格子代替
            ctx.fillStyle = b.pass[y * w + x] ? COLOR_PASS : COLOR_BLOCK;
            ctx.fillRect(dx, dy, rt, rt);
        }
        var sh = data[(4 * h + y) * w + x] || 0;
        if (sh & 0x0f) {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            for (var i = 0; i < 4; i++) {
                if (sh & (1 << i)) ctx.fillRect(dx + (i % 2) * rt / 2, dy + Math.floor(i / 2) * rt / 2, rt / 2, rt / 2);
            }
        }
    }

    function stepBase() {
        var b = MAPV.base;
        if (!b || b.phase === 'done') return;
        if (b.phase === 'wait') {
            var timeout = Date.now() - b.t0 > 8000;
            if (!bitmapsSettled(b) && !timeout) return;
            for (var i = 0; i < 9; i++) b.sources[i] = bmDrawable(b.bitmaps[i]);
            b.phase = 'render';
        }
        var t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        while (b.row < b.h) {
            for (var x = 0; x < b.w; x++) renderTileCell(b, x, b.row);
            b.row++;
            MAPV.dirty = true;
            var now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            if (now - t0 > 8) break;
        }
        if (b.row >= b.h) b.phase = 'done';
    }

    //---- 事件 ----------------------------------------------------------------
    // 事件分类：tp=传送点（紫）、hid=可能的隐藏路径（橙）、ev=普通事件（蓝）
    var CLS_NAME = { ev: '普通事件', tp: '传送点', hid: '可能的隐藏路径' };

    // 遍历事件指令（含一层公共事件调用），visit(command)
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

    // 分析一个事件的所有页：传送指令(201) 和 “玩家穿墙”(移动路线 Through ON / 脚本 through)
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
            // 只有“打开穿墙却没有在同一页里关掉”才算，过场动画里临时穿墙再关掉的不算
            if (on && !off) res.through.push(pi + 1);
        }
        return res;
    }

    function classOf(an) {
        if (an.tps.length) return 'tp';
        if (an.through.length) return 'hid';
        return 'ev';
    }

    // 地图分析：事件分类 + “薄墙”隐藏路径格子
    function analyzeMap(b) {
        var w = b.w, h = b.h, data = b.data, n = w * h, i, x, y;
        b.an = {}; b.hidCells = []; b.stats = { pockets: 0, skipped: 0 };
        var curId = $gameMap.mapId();
        var tpCells = {};      // 本图内传送的落点和入口，所在的“孤岛”算作已有解释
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
        if (n > 90000) return;   // 特别大的地图不做通行分析
        // 每格四个方向的通行 + 是否有可见图块
        var DIRS = [[2, 0, 1], [4, -1, 0], [6, 1, 0], [8, 0, -1]];
        var mask = new Uint8Array(n), vis = new Uint8Array(n);
        for (y = 0; y < h; y++) {
            for (x = 0; x < w; x++) {
                var idx = y * w + x, v = 0;
                for (var z = 0; z < 4; z++) { var tid = data[(z * h + y) * w + x] || 0; if (tid > 0 && tid < 8192) { v = 1; break; } }
                vis[idx] = v;
                var m = 0;
                if (v) {
                    for (var k = 0; k < 4; k++) {
                        var ok = false;
                        try { ok = !!$gameMap.isPassable(x, y, DIRS[k][0]); } catch (e) { ok = false; }
                        if (ok) m |= (1 << k);
                    }
                }
                mask[idx] = m;
            }
        }
        // 连通分量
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
        // 每个“走不到的孤岛”找出和主区域只隔一格障碍的格子（薄墙）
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
                    if (!vis[bi] || mask[bi]) continue;            // 中间这格要是“看得见、完全不能走”的障碍
                    if (comp[ai] < 0 || !R[comp[ai]]) continue;    // 另一侧要是玩家能走到的区域
                    (perComp[ci] = perComp[ci] || []).push({ x: bx, y: by, size: sizes[ci], fx: ax, fy: ay, tx: x, ty: y });
                }
            }
        }
        var seenCell = {};
        for (var cc in perComp) {
            var cells = perComp[cc];
            if (cells.length > 4) { b.stats.skipped++; continue; }     // 边界太长：多半是大片装饰地面/屋顶，不当隐藏路径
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
        var clsText = '类别：' + CLS_NAME[item.cls] + (item.cls === 'tp' ? '（紫）' : item.cls === 'hid' ? '（橙）' : '（蓝）');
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
            lines.push('当前页：无（未出现：已被「暂时消除事件」擦除，标记为空心）');
        } else {
            lines.push('当前页：无 / 共 ' + pages.length + ' 页（未出现：所有页面的出现条件都不满足，标记为空心）');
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
        if (MAPV.info) {
            if (!item) { MAPV.info.style.display = 'none'; MAPV.infoText = ''; }
        }
    }

    // 点击/滚轮调整透明度
    function setMapOpacity(v, save) {
        v = Math.max(0.2, Math.min(1, Math.round(v * 20) / 20));
        MAPV.opacity = v;
        if (save !== false) {
            try { window.localStorage.setItem(OPACITY_KEY, String(v)); } catch (e) { /* ignore */ }
        }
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
            if (MAPV.suppress) return;
            if (!MAPV.lay || !MAPV.base) return;
            var p = localXY(e), px = p.x, py = p.y;
            var L = MAPV.lay;
            if (py < L.headH) {
                var k = hitBtn(p);
                if (k === 'minus') setMapOpacity(MAPV.opacity - 0.05, true);
                else if (k === 'plus') setMapOpacity(MAPV.opacity + 0.05, true);
                else if (k === 'text') setMapOpacity(cfg.mapOpacity, true);     // 点百分数：恢复参数里的默认值
                else if (k === 'zminus') zoomBy(1 / ZSTEP);
                else if (k === 'zplus') zoomBy(ZSTEP);
                else if (k === 'ztext') setZoom(1);
                else if (k === 'reset') resetView();
                return;
            }
            // 只认窗口里看得见的部分；点到窗口外的内容（被裁掉）不算
            if (!inView(p)) { selectEvent(null); return; }
            var radius = Math.max(Math.min(L.s * 0.6, 14 * L.ui), 6 * L.ui);
            var list = collectPickables(), cands = [];
            for (var i = 0; i < list.length; i++) {
                var it = list[i];
                var cx = L.mx + (it.x + 0.5) * L.s, cy = L.my + (it.y + 0.5) * L.s;
                var dist = Math.sqrt((cx - px) * (cx - px) + (cy - py) * (cy - py));
                if (dist <= radius) cands.push({ it: it, dist: dist });
            }
            if (!cands.length) { selectEvent(null); return; }
            cands.sort(function(a, b) { return (a.dist - b.dist) || (a.it.id - b.it.id); });
            var ids = cands.map(function(c) { return c.it.key; }).join(',');
            var idx = 0;
            if (ids === MAPV.selIds) idx = (MAPV.selIdx + 1) % cands.length;
            MAPV.selIds = ids; MAPV.selIdx = idx;
            MAPV.sel = cands[idx].it.key;
            MAPV.infoText = '';
            MAPV.dirty = true;
            refreshInfo();
        } catch (err) {
            console.error('[QuickSaveLoad] 地图点击处理失败', err);
        }
    }

    function refreshInfo() {
        if (!MAPV.info) return;
        if (MAPV.sel === null) { MAPV.info.style.display = 'none'; return; }
        var text = null, i;
        if (MAPV.sel.charAt(0) === 'c') {
            var cells = (MAPV.base && MAPV.base.hidCells) || [];
            for (i = 0; i < cells.length; i++) if (('c' + cells[i].x + '_' + cells[i].y) === MAPV.sel) { text = describeCell(cells[i]); break; }
        } else {
            for (i = 0; i < MAPV.events.length; i++) if (MAPV.events[i].key === MAPV.sel) { text = describeEvent(MAPV.events[i]); break; }
        }
        if (text === null) { selectEvent(null); return; }
        if (MAPV.selIds && MAPV.selIds.indexOf(',') >= 0) {
            text += '\n（附近有 ' + MAPV.selIds.split(',').length + ' 个标记，再点一次切换）';
        }
        if (text !== MAPV.infoText) {
            MAPV.infoText = text;
            MAPV.info.textContent = text;
        }
        MAPV.info.style.display = 'block';
        placeInfo();
    }

    // 详情框默认放在窗口下面；下面放不下就放上面；上下都放不下（窗口很大）就盖在窗口内部的底部
    function placeInfo() {
        var info = MAPV.info, L = MAPV.lay;
        if (!info || !L || !MAPV.root || info.style.display === 'none') return;
        var r = MAPV.root.getBoundingClientRect();
        var h = info.offsetHeight + 6;
        var mode = 'below';
        if (r.top + L.ch + h > window.innerHeight) mode = (r.top - h >= 0) ? 'above' : 'inside';
        info.style.top = mode === 'below' ? '100%' : 'auto';
        info.style.bottom = mode === 'below' ? 'auto' : (mode === 'above' ? '100%' : '2px');
        info.style.marginTop = mode === 'below' ? '3px' : '0';
        info.style.marginBottom = mode === 'above' ? '3px' : '0';
        info.style.pointerEvents = mode === 'inside' ? 'none' : 'auto';   // 盖在地图上时让点击穿过去，不挡住下面的标记
    }

    //---- 布局、缩放、平移 ----------------------------------------------------
    // 窗口大小跟着内容走：缩小时窗口变小，放大时窗口变大，大到画面的 96%×92% 后停住，
    // 超出的部分用拖动平移来看。zoom=1 时和 v1.4.0 的默认大小一样。
    function computeLayout(rect, zoom) {
        var W = MAPV.base.w, H = MAPV.base.h;
        var ui = Math.max(0.75, Math.min(1.8, rect.width / 816));
        var headH = Math.round(32 * ui);
        var maxW = Math.floor(rect.width * 0.42), maxH = Math.floor(rect.height * 0.6);
        var minW = Math.round(360 * ui);
        var s0 = Math.min((maxW - 2) / W, (maxH - headH - 2) / H, 24 * ui);
        if (!(s0 > 0.2)) s0 = 0.2;
        var z = Math.max(ZMIN, Math.min(ZMAX, zoom));
        var s = Math.max(Math.min(0.2, s0), Math.min(Math.max(s0, 96 * ui), s0 * z));
        var maxVW = Math.max(40, Math.floor(rect.width * 0.96) - 2);
        var maxVH = Math.max(40, Math.floor(rect.height * 0.92) - headH - 2);
        var vh = Math.ceil(Math.max(Math.min(H * s, maxVH), 16 * ui));
        var cw = Math.ceil(Math.max(Math.min(W * s, maxVW) + 2, minW));
        cw = Math.max(60, Math.min(cw, Math.floor(rect.width)));
        return { ui: ui, headH: headH, s: s, s0: s0, z: s / s0, mk: Math.min(1.8, Math.max(1, Math.sqrt(s / s0))),
                 vx: 1, vy: headH, vw: cw - 2, vh: vh, cw: cw, ch: headH + vh + 2,
                 mx: 1, my: headH, mw: W * s, mh: H * s };
    }

    // 把内容偏移夹到合理范围：内容比窗口小就居中，比窗口大就不许露出空白
    function clampOff(L, ox, oy) {
        var cwid = L.mw, chei = L.mh;
        ox = cwid <= L.vw ? (L.vw - cwid) / 2 : Math.max(L.vw - cwid, Math.min(0, ox));
        oy = chei <= L.vh ? (L.vh - chei) / 2 : Math.max(L.vh - chei, Math.min(0, oy));
        return [ox, oy];
    }

    function syncOffset() {
        var L = MAPV.lay;
        if (!L) return;
        var c = clampOff(L, MAPV.ox, MAPV.oy);
        MAPV.ox = c[0]; MAPV.oy = c[1];
        L.mx = L.vx + MAPV.ox; L.my = L.vy + MAPV.oy;
    }

    function setOffset(ox, oy) {
        MAPV.ox = ox; MAPV.oy = oy;
        syncOffset();
        MAPV.dirty = true;
    }

    function applyLayout(rect) {
        var key = MAPV.base.w + 'x' + MAPV.base.h + '@' + Math.round(rect.width) + 'x' + Math.round(rect.height) +
            '/' + (window.devicePixelRatio || 1) + '/z' + MAPV.zoom.toFixed(5);
        if (key === MAPV.layKey && MAPV.lay) return;
        var L = computeLayout(rect, MAPV.zoom);
        var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
        MAPV.zoom = L.z;
        MAPV.lay = L; MAPV.layKey = key; MAPV.dpr = dpr;
        if (MAPV.centerPlayer) {
            MAPV.centerPlayer = false;
            try {
                var gx = typeof $gamePlayer._realX === 'number' ? $gamePlayer._realX : $gamePlayer.x;
                var gy = typeof $gamePlayer._realY === 'number' ? $gamePlayer._realY : $gamePlayer.y;
                MAPV.ox = L.vw / 2 - (gx + 0.5) * L.s;
                MAPV.oy = L.vh / 2 - (gy + 0.5) * L.s;
            } catch (e) { MAPV.ox = 0; MAPV.oy = 0; }
        }
        syncOffset();
        MAPV.canvas.style.width = L.cw + 'px';
        MAPV.canvas.style.height = L.ch + 'px';
        MAPV.canvas.width = Math.round(L.cw * dpr);
        MAPV.canvas.height = Math.round(L.ch * dpr);
        var fs = Math.max(10, Math.round(12 * L.ui));
        MAPV.info.style.width = L.cw + 'px';
        MAPV.info.style.fontSize = fs + 'px';
        MAPV.dirty = true;
    }

    // 窗口位置：相对游戏画面左上角；超出画面（或浏览器窗口）时夹回可见范围
    function boundPos(rect, L, p) {
        var x = Math.max(0, Math.min(p.x, rect.width - L.cw));
        var y = Math.max(0, Math.min(p.y, rect.height - L.ch));
        var ax = Math.max(0, Math.min(rect.left + x, (window.innerWidth || 1e9) - L.cw));
        var ay = Math.max(0, Math.min(rect.top + y, (window.innerHeight || 1e9) - L.ch));
        return { x: ax - rect.left, y: ay - rect.top };
    }
    function placeRoot(rect) {
        var L = MAPV.lay;
        if (!L || !MAPV.root) return;
        var p = boundPos(rect, L, MAPV.pos || { x: 6 * L.ui, y: 6 * L.ui });
        var ax = rect.left + p.x, ay = rect.top + p.y;
        MAPV.cur = { x: p.x, y: p.y };
        var k = Math.round(ax) + ',' + Math.round(ay);
        if (k !== MAPV.rectKey) {
            MAPV.rectKey = k;
            MAPV.root.style.left = Math.round(ax) + 'px';
            MAPV.root.style.top = Math.round(ay) + 'px';
        }
    }

    function savePos() {
        saveItem(POS_KEY, MAPV.pos ? JSON.stringify({ x: Math.round(MAPV.pos.x), y: Math.round(MAPV.pos.y) }) : null);
    }

    // 以窗口里 (cx, cy)（画布内的像素坐标）为中心缩放；不给坐标就以窗口中心缩放
    function zoomBy(factor, cx, cy) {
        var b = MAPV.base, L = MAPV.lay;
        if (!b || !L) return false;
        var rect = gameCanvasRect();
        if (!rect) return false;
        if (cx === undefined || cy === undefined || cx < L.vx || cx > L.vx + L.vw || cy < L.vy || cy > L.vy + L.vh) {
            cx = L.vx + L.vw / 2; cy = L.vy + L.vh / 2;
        }
        var wx = (cx - L.mx) / L.s, wy = (cy - L.my) / L.s;       // 鼠标下的地图格坐标（小数）
        var L2 = computeLayout(rect, MAPV.zoom * factor);
        if (Math.abs(L2.s - L.s) < 1e-9) return false;
        var ox = cx - L2.vx - wx * L2.s, oy = cy - L2.vy - wy * L2.s;
        var c = clampOff(L2, ox, oy);
        var cur = MAPV.cur || { x: 0, y: 0 }, np = { x: cur.x, y: cur.y };
        // 窗口大小跟着内容变（或内容比窗口小）时，挪一下窗口，让鼠标下的那一点保持不动
        if (L2.cw !== L.cw || L2.mw <= L2.vw || L.mw <= L.vw) np.x = cur.x + (ox - c[0]);
        if (L2.ch !== L.ch || L2.mh <= L2.vh || L.mh <= L.vh) np.y = cur.y + (oy - c[1]);
        // 窗口已经贴到画面边缘挪不动时，用平移来补偿，让鼠标下的那一点尽量不动
        var cp = boundPos(rect, L2, np);
        c = clampOff(L2, c[0] + (np.x - cp.x), c[1] + (np.y - cp.y));
        np = cp;
        MAPV.zoom = L2.z; MAPV.ox = c[0]; MAPV.oy = c[1]; MAPV.pos = np;
        MAPV.layKey = '';
        saveItem(ZOOM_KEY, String(Math.round(MAPV.zoom * 10000) / 10000));
        savePos();
        MAPV.dirty = true;
        try { mapTick(); } catch (e) { console.error('[QuickSaveLoad]', e); }
        if (MAPV.cur) { MAPV.pos = { x: MAPV.cur.x, y: MAPV.cur.y }; savePos(); }   // 记下实际（夹回画面内之后）的位置
        return true;
    }

    function setZoom(z) {
        if (!MAPV.base || !MAPV.lay) { MAPV.zoom = Math.max(ZMIN, Math.min(ZMAX, z)); return; }
        zoomBy(z / MAPV.zoom);
    }

    // 复位：缩放 100%、窗口回到默认位置、内容回到默认（放大时对准玩家）
    function resetView() {
        MAPV.zoom = 1; MAPV.pos = null; MAPV.ox = 0; MAPV.oy = 0;
        MAPV.centerPlayer = true; MAPV.layKey = ''; MAPV.dirty = true;
        saveItem(ZOOM_KEY, null); saveItem(POS_KEY, null);
        try { mapTick(); } catch (e) { console.error('[QuickSaveLoad]', e); }
    }

    function mapTitle() {
        var id = $gameMap.mapId(), n = '';
        try {
            if (typeof $dataMapInfos !== 'undefined' && $dataMapInfos && $dataMapInfos[id]) n = $dataMapInfos[id].name || '';
        } catch (e) { n = ''; }
        try { if ($gameMap.displayName && $gameMap.displayName()) n = $gameMap.displayName(); } catch (e2) { /* ignore */ }
        return '地图 ' + id + (n ? ' ' + n : '');
    }

    function drawMarkers(ctx, L, list) {
        var s = L.s;
        var m = Math.max(3, Math.min(s * 0.7, 12 * L.ui * L.mk));
        var COL = { ev: '#3b8cff', tp: '#b455ff', hid: '#ff9a1f' };
        var groups = { ev: [], tp: [], hid: [] }, i, k, p;
        for (i = 0; i < list.length; i++) groups[list[i].cls].push(list[i]);
        function pos(it) { return [L.mx + (it.rx + 0.5) * s, L.my + (it.ry + 0.5) * s]; }
        var lw = Math.max(1, L.ui);
        // 橙色圆点：薄墙格子（可能的隐藏路径）
        var cells = (MAPV.base && MAPV.base.hidCells) || [];
        var cr = Math.max(2.5, Math.min(s * 0.4, 6 * L.ui * L.mk));
        for (i = 0; i < cells.length; i++) {
            var cx = L.mx + (cells[i].x + 0.5) * s, cy = L.my + (cells[i].y + 0.5) * s;
            ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2);
            ctx.fillStyle = COL.hid; ctx.fill();
            ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.stroke();
        }
        // 事件：先画普通（蓝），再橙，最后紫；未出现的画成同色空心方框，出现的画成实心方块
        ['ev', 'hid', 'tp'].forEach(function(cls) {
            var arr = groups[cls];
            ctx.lineWidth = lw;
            for (var j = 0; j < arr.length; j++) {
                if (arr[j].active) continue;
                var q = pos(arr[j]);
                ctx.strokeStyle = COL[cls];
                ctx.strokeRect(q[0] - m / 2 + 0.5, q[1] - m / 2 + 0.5, m - 1, m - 1);
            }
            for (j = 0; j < arr.length; j++) {
                if (!arr[j].active) continue;
                var q2 = pos(arr[j]);
                ctx.fillStyle = COL[cls];
                ctx.fillRect(q2[0] - m / 2, q2[1] - m / 2, m, m);
                if (m >= 5) {
                    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
                    ctx.strokeRect(q2[0] - m / 2 + 0.5, q2[1] - m / 2 + 0.5, m - 1, m - 1);
                }
            }
        });
        // 选中的标记：白色粗框
        if (MAPV.sel !== null) {
            var sx = null, sy = null;
            if (MAPV.sel.charAt(0) === 'c') {
                for (k = 0; k < cells.length; k++) if (('c' + cells[k].x + '_' + cells[k].y) === MAPV.sel) { sx = L.mx + (cells[k].x + 0.5) * s; sy = L.my + (cells[k].y + 0.5) * s; }
            } else {
                for (k = 0; k < list.length; k++) if (list[k].key === MAPV.sel) { p = pos(list[k]); sx = p[0]; sy = p[1]; break; }
            }
            if (sx !== null) {
                var a = m + 4 * L.ui;
                ctx.lineWidth = Math.max(2, 2 * L.ui);
                ctx.strokeStyle = '#ffffff';
                ctx.strokeRect(sx - a / 2, sy - a / 2, a, a);
            }
        }
        // 玩家：绿色圆点带白边
        var px = L.mx + ((typeof $gamePlayer._realX === 'number' ? $gamePlayer._realX : $gamePlayer.x) + 0.5) * s;
        var py = L.my + ((typeof $gamePlayer._realY === 'number' ? $gamePlayer._realY : $gamePlayer.y) + 0.5) * s;
        var pr = Math.max(3, Math.min(s * 0.55, 8 * L.ui * L.mk));
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = '#2ee66b';
        ctx.fill();
        ctx.lineWidth = Math.max(1.5, 1.5 * L.ui);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
    }

    function drawLegend(ctx, L, y, counts, limit) {
        var fs = Math.max(9, Math.round(11 * L.ui));
        ctx.font = fs + 'px "Microsoft YaHei",sans-serif';
        ctx.textBaseline = 'middle';
        var x = 6 * L.ui, b = Math.round(8 * L.ui);
        function item(kind, text) {
            if (kind === 'p') {
                ctx.beginPath(); ctx.arc(x + b / 2, y, b / 2, 0, Math.PI * 2);
                ctx.fillStyle = '#2ee66b'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#fff'; ctx.stroke();
            } else {
                ctx.fillStyle = kind === 'b' ? '#3b8cff' : kind === 'u' ? '#b455ff' : '#ff9a1f';
                ctx.fillRect(x, y - b / 2, b, b);
            }
            x += b + 3;
            ctx.fillStyle = '#fff';
            ctx.fillText(text, x, y);
            x += ctx.measureText(text).width + 7 * L.ui;
        }
        item('p', '玩家');
        item('b', '事件 ' + counts.ev);
        item('u', '传送 ' + counts.tp);
        item('o', '隐藏 ' + counts.hid);
        var note = '空心=未出现';
        if (x + ctx.measureText(note).width + 14 * L.ui + b < limit) {
            ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y - b / 2 + 0.5, b - 1, b - 1);
            ctx.fillStyle = '#ddd'; ctx.fillText(note, x + b + 3, y);
        }
    }

    // 一组 [标签 －  值  ＋]，从 right 往左画；登记按钮位置到 MAPV.btn[prefix+'minus'/'plus'/'text']
    function drawStepper(ctx, L, right, cy, tag, value, prefix) {
        var fs = Math.max(10, Math.round(12 * L.ui));
        var bw = Math.round(16 * L.ui), bh = Math.round(16 * L.ui);
        ctx.font = 'bold ' + fs + 'px "Microsoft YaHei",sans-serif';
        var tw = Math.ceil(ctx.measureText('100%').width) + 4;
        var gap = 3 * L.ui;
        var xPlus = right - bw;
        var xText = xPlus - gap - tw;
        var xMinus = xText - gap - bw;
        var top = cy - bh / 2;
        ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        [[xMinus, '－'], [xPlus, '＋']].forEach(function(b) {
            ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(b[0], top, bw, bh);
            ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(b[0] + 0.5, top + 0.5, bw - 1, bh - 1);
            ctx.fillStyle = '#fff'; ctx.fillText(b[1], b[0] + bw / 2, cy);
        });
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(value, xText + tw / 2, cy);
        ctx.textAlign = 'right';
        ctx.font = Math.max(9, fs - 1) + 'px "Microsoft YaHei",sans-serif';
        ctx.fillStyle = '#b8c4d0';
        ctx.fillText(tag, xMinus - gap - 1, cy);
        var tagW = ctx.measureText(tag).width;
        ctx.textAlign = 'left';
        var B = MAPV.btn;
        B[prefix + 'minus'] = [xMinus, top, bw, bh];
        B[prefix + 'plus'] = [xPlus, top, bw, bh];
        B[prefix + 'text'] = [xText, top, tw, bh];
        return xMinus - gap - 1 - tagW;
    }

    function drawResetButton(ctx, L, right, cy) {
        var fs = Math.max(10, Math.round(12 * L.ui));
        var bw = Math.round(32 * L.ui), bh = Math.round(16 * L.ui);
        var x = right - bw, top = cy - bh / 2;
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, top, bw, bh);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, top + 0.5, bw - 1, bh - 1);
        ctx.font = fs + 'px "Microsoft YaHei",sans-serif';
        ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText('复位', x + bw / 2, cy);
        ctx.textAlign = 'left';
        MAPV.btn.reset = [x, top, bw, bh];
        return x;
    }

    function drawBase(ctx, b, L) {
        // 只画窗口里看得见的那部分图块，放大很多倍也不会画出巨大的目标区域
        var s = L.s, rt = b.rt;
        var tx0 = Math.max(0, Math.floor((L.vx - L.mx) / s)), ty0 = Math.max(0, Math.floor((L.vy - L.my) / s));
        var tx1 = Math.min(b.w, Math.ceil((L.vx + L.vw - L.mx) / s)), ty1 = Math.min(b.h, Math.ceil((L.vy + L.vh - L.my) / s));
        if (tx1 <= tx0 || ty1 <= ty0) return;
        ctx.imageSmoothingEnabled = s <= rt * 1.01;     // 放大到比原图块还大时用硬边像素，更清晰
        try { ctx.imageSmoothingQuality = 'high'; } catch (e) { /* ignore */ }
        ctx.drawImage(b.canvas, tx0 * rt, ty0 * rt, (tx1 - tx0) * rt, (ty1 - ty0) * rt,
                      L.mx + tx0 * s, L.my + ty0 * s, (tx1 - tx0) * s, (ty1 - ty0) * s);
    }

    function redraw() {
        var b = MAPV.base, L = MAPV.lay, ctx = MAPV.ctx;
        if (!b || !L || !ctx) return;
        var dpr = MAPV.dpr || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, L.cw, L.ch);
        // 标题栏背景：固定不透明度，不随地图透明度变化
        ctx.fillStyle = 'rgba(10,12,16,0.92)';
        ctx.fillRect(0, 0, L.cw, L.headH);
        // 地图区域：衬底 + 底图，只有这两样乘上透明度
        ctx.save();
        ctx.beginPath(); ctx.rect(0, L.headH, L.cw, L.ch - L.headH); ctx.clip();
        ctx.globalAlpha = MAPV.opacity;
        ctx.fillStyle = 'rgba(10,12,16,0.88)';
        ctx.fillRect(0, L.headH, L.cw, L.ch - L.headH);
        ctx.beginPath(); ctx.rect(L.vx, L.vy, L.vw, L.vh); ctx.clip();
        drawBase(ctx, b, L);
        ctx.restore();
        ctx.globalAlpha = 1;
        // 窗口边框（不透明）
        ctx.strokeStyle = COLOR_BORDER;
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, L.headH - 0.5, L.cw - 1, L.vh + 2);
        // 标记（不透明），裁在窗口范围内
        var list = collectEvents();
        var counts = { ev: 0, tp: 0, hid: (b.hidCells || []).length };
        for (var i = 0; i < list.length; i++) {
            if (list[i].cls === 'hid') counts.hid++;
            else counts[list[i].cls]++;
        }
        ctx.save();
        ctx.beginPath(); ctx.rect(L.vx, L.vy, L.vw, L.vh); ctx.clip();
        drawMarkers(ctx, L, list);
        ctx.restore();
        // 标题、控制按钮与图例（不透明）
        MAPV.btn = {};
        var y1 = L.headH * 0.28, y2 = L.headH * 0.72;
        var xr = drawResetButton(ctx, L, L.cw - 5 * L.ui, y1);
        var xCtl = drawStepper(ctx, L, xr - 5 * L.ui, y1, '缩放', Math.round(MAPV.zoom * 100) + '%', 'z');
        var xOp = drawStepper(ctx, L, L.cw - 5 * L.ui, y2, '透明', Math.round(MAPV.opacity * 100) + '%', '');
        var fs = Math.max(10, Math.round(12 * L.ui));
        ctx.font = 'bold ' + fs + 'px "Microsoft YaHei",sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        var title = mapTitle() + (b.phase === 'done' ? '' : '（图块加载中…）');
        ctx.fillText(title, 6 * L.ui, y1, Math.max(20, xCtl - 12 * L.ui));
        drawLegend(ctx, L, y2, counts, xOp - 6 * L.ui);
        MAPV.dirty = false;
        refreshInfo();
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
        stepBase();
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
    // [ ] 键：只在地图叠加层开着、并且正显示时才处理，其它时候不拦截这两个键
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
                // 地图叠加层是开着的（只是当前不在地图画面）：这时按键等于关闭它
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
