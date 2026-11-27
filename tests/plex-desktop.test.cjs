const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,
    '../macosfullscreenspace/contents/code/main.js'), 'utf8');

function signal() {
    const handlers = [];
    return { connect(fn) { handlers.push(fn); }, emit(...args) {
        for (const fn of handlers.slice()) fn(...args);
    } };
}

function setup() {
    let next = 1;
    const base = { id: 'base', name: 'Desktop 1' };
    const workspace = { desktops: [base], currentDesktop: base, stackingOrder: [],
        windowAdded: signal(), windowRemoved: signal(), currentDesktopChanged: signal(),
        windowActivated: signal(),
        createDesktop(position, name) {
            this.desktops.splice(position, 0, { id: `desktop-${next++}`, name });
        },
        removeDesktop(desktop) {
            assert(!this.stackingOrder.some(w => !w.deleted && !w.closing && w.desktops.includes(desktop)),
                'must never remove a desktop with a remaining window');
            this.desktops.splice(this.desktops.indexOf(desktop), 1);
        }
    };
    const context = vm.createContext({ workspace, KWin: { ElectricTop: 1, ElectricTopLeft: 2 },
        unregisterScreenEdge() {}, registerScreenEdge() {}, registerShortcut() {}, callDBus() {} });
    vm.runInContext(source, context);
    function window(app = 'example') {
        let desktops = [workspace.currentDesktop];
        const w = { normalWindow: true, fullScreenable: true, resourceClass: app,
            caption: app, deleted: false, onAllDesktops: false, fullScreen: false,
            noBorder: false, maximizeMode: 0,
            interactiveMoveResizeStarted: signal(), interactiveMoveResizeFinished: signal(),
            maximizedAboutToChange: signal(), maximizedChanged: signal(),
            fullScreenChanged: signal(), desktopsChanged: signal(), closed: signal(),
            setMaximize(horizontal, vertical) {
                const mode = (horizontal ? 1 : 0) | (vertical ? 2 : 0);
                this.maximizedAboutToChange.emit(mode);
                this.maximizeMode = mode;
                this.maximizedChanged.emit();
            }
        };
        Object.defineProperty(w, 'desktops', { get() { return desktops; },
            set(value) { desktops = value; w.desktopsChanged.emit(); } });
        workspace.stackingOrder.push(w);
        workspace.windowAdded.emit(w);
        return w;
    }
    function close(w) {
        w.closing = true;
        w.closed.emit();
        w.deleted = true;
        workspace.stackingOrder.splice(workspace.stackingOrder.indexOf(w), 1);
        workspace.windowRemoved.emit(w);
    }
    return { workspace, context, base, window, close };
}

{
    const { workspace, context, base, window, close } = setup();
    assert.equal(workspace.desktops.length, 1, 'no permanent Plex desktop');
    const browser = window();
    context.enterFullscreenSpace(browser);
    const space = browser.desktops[0];
    const name = space.name;
    const plex = window('Plex');
    assert.equal(workspace.desktops[1].name, 'Plex');
    assert.equal(workspace.desktops[2], space, 'existing Space shifts to position 3');
    assert.equal(space.name, name);
    assert.equal(browser.desktops[0], space, 'membership still follows the same ID');
    assert.equal(context.sessions.length, 1, 'Plex is not a fullscreen Space');
    context.enterFullscreenSpace(plex);
    assert.equal(workspace.desktops.length, 3, 'Plex does not create a duplicate Space');
    close(plex);
    assert.equal(workspace.desktops[1], space, 'Space returns to position 2');
    context.leaveFullscreenSpaceNormally(context.sessions[0], false);
    assert.equal(browser.desktops[0], base);
    assert.equal(workspace.desktops.length, 1);
}
{
    const { workspace, base, window, close } = setup();
    const plex = window('Plex');
    const other = window();
    other.minimized = true;
    close(plex);
    assert.equal(workspace.desktops[1].name, 'Plex', 'retain desktop for another app');
    other.desktops = [base];
    assert.equal(workspace.desktops.length, 1, 'remove when last app moves out');
}
{
    const { workspace, window, close } = setup();
    const first = window('Plex');
    const second = window('Plex');
    assert.equal(first.desktops[0], second.desktops[0]);
    close(first);
    assert.equal(workspace.desktops.length, 2, 'second Plex window retains desktop');
    close(second);
    assert.equal(workspace.desktops.length, 1);
}
{
    const { workspace, context, base, window, close } = setup();
    const plex = window('Plex');
    const browser = window();
    context.enterFullscreenSpace(browser);
    const space = browser.desktops[0];
    close(plex);
    assert.equal(context.sessions[0].returnDesktop, base, 'repair removed return desktop');
    assert.equal(context.sessions[0].originalDesktops[0], base);
    assert.equal(workspace.desktops[1], space);
    context.leaveFullscreenSpaceNormally(context.sessions[0], false);
    assert.equal(browser.desktops[0], base);
    assert.equal(workspace.desktops.length, 1);
}
{
    const { workspace, context, window, close } = setup();
    const plex = window('Plex');
    const sticky = window();
    sticky.onAllDesktops = true;
    sticky.desktops = [];
    close(plex);
    assert.equal(workspace.desktops.length, 1, 'sticky windows do not retain Plex desktop');
    const reopened = window('Plex');
    assert.equal(workspace.desktops[1], reopened.desktops[0], 'relaunch creates fresh desktop');
    const id = reopened.desktops[0].id;
    // Reload with fresh signals, as KWin disconnects the unloaded script.
    for (const key of ['windowAdded', 'windowRemoved', 'currentDesktopChanged', 'windowActivated']) {
        workspace[key] = signal();
    }
    for (const w of workspace.stackingOrder) {
        for (const key of ['interactiveMoveResizeStarted', 'interactiveMoveResizeFinished',
            'maximizedAboutToChange', 'maximizedChanged', 'fullScreenChanged', 'desktopsChanged', 'closed']) {
            w[key] = signal();
        }
    }
    vm.runInContext(source, context);
    assert.equal(context.plexDesktop.id, id, 'reload recovers Plex desktop');
    assert.equal(workspace.desktops.length, 2, 'reload creates no duplicate');
}
console.log('Plex desktop regression checks passed (existing Spaces, occupancy, moves, return, reload).');
