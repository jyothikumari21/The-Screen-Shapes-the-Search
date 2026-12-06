/* No external DOM package: a tiny browser mock verifies Maya's click selectors. */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this.disabled = false;
    this.textContent = '';
    this.classes = new Set();
    this.classList = {
      toggle: (value, force) => {
        if (force) this.classes.add(value);
        else this.classes.delete(value);
      }
    };
  }
  appendChild(element) { this.children.push(element); return element; }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key,value) { this.attributes[key] = String(value); }
  removeAttribute(key) { delete this.attributes[key]; }
  addEventListener(type,callback) {
    if(!this.listeners[type])this.listeners[type]=[];
    this.listeners[type].push(callback);
  }
  click() {
    for(const callback of (this.listeners.click || [])) callback();
  }
}
function buildPage() {
  const ids = {};
  const names = ['click-trail', 'session-state', 'maya-previous','maya-next',
    'maya-progress-label','maya-progress-fill','maya-active-detail'];
  for(const name of names) ids[name] = new Element('div');
  const document = {
    getElementById: key => ids[key] || null,
    createElement: tag => new Element(tag),
    querySelectorAll: selector => selector === '#click-trail .trail-item' ? ids['click-trail'].children : []
  };
  const source=fs.readFileSync('docs/site.js','utf8');
  assert.match(source,/main\(\);\s*$/);
  // Prevent the network-oriented startup function from running in the unit test.
  const script=source.replace(/main\(\);\s*$/, '') +
    '\n;globalThis.testApi={renderTrail,enableMayaStepper};';
  const context={document,Intl};
  vm.runInNewContext(script,context);
  return {ids,api:context.testApi};
}
test('historical session cards are selectable buttons with working step controls', () => {
  const {ids,api}=buildPage();
  const session={maya_session:[
    {order:1,model:'A2',category:'1',position:'Top left',price:43},
    {order:2,model:'A8',category:'1',position:'Top right',price:62},
    {order:3,model:'A11',category:'1',position:'Bottom left',price:62}
  ]};
  api.renderTrail(session);
  api.enableMayaStepper(session);
  const cards=ids['click-trail'].children;
  assert.equal(cards.length,3);
  assert.ok(cards.every(card => card.tagName==='BUTTON' && card.type==='button'));
  assert.equal(cards[0].attributes['aria-pressed'],'true');
  assert.equal(cards[1].attributes['aria-pressed'],'false');
  assert.equal(ids['maya-previous'].disabled,true);
  cards[2].click();
  assert.equal(ids['maya-progress-label'].textContent,'Recorded click 3 of 3');
  assert.equal(cards[2].attributes['aria-pressed'],'true');
  assert.equal(cards[0].attributes['aria-pressed'],'false');
  assert.equal(ids['maya-next'].disabled,true);
  assert.match(ids['maya-active-detail'].textContent,/A11/);
  ids['maya-previous'].click();
  assert.equal(ids['maya-progress-label'].textContent,'Recorded click 2 of 3');
  assert.equal(ids['maya-next'].disabled,false);
  ids['maya-next'].click();
  assert.equal(ids['maya-progress-label'].textContent,'Recorded click 3 of 3');
  cards[0].click();
  assert.equal(ids['maya-progress-label'].textContent,'Recorded click 1 of 3');
  assert.equal(ids['maya-previous'].disabled,true);
});

test('published page contains an obvious comparison shortcut and cache-busted assets',()=>{
  const html=fs.readFileSync('docs/index.html','utf8');
  assert.match(html,/data-site-version="2026-12-06-maya-clicks"/);
  assert.match(html,/Open interactive comparison/);
  assert.match(html,/id="maya-trail"/);
  assert.match(html,/id="try"/);
  assert.match(html,/site\.js\?v=2026-12-06-maya-clicks/);
});
