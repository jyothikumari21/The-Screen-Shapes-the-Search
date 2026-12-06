/* Interactive HCI teaching demo. All products are fictional and events stay in memory.
   NOT the historical UCI records. See the real analysis in site.js. */
(() => {
  'use strict';

  const grid = document.getElementById('demo-products');
  const eventBody = document.getElementById('demo-events');
  const latest = document.getElementById('demo-latest');
  const counter = document.getElementById('demo-count');
  const resetButton = document.getElementById('demo-reset');
  const downloadButton = document.getElementById('demo-download');
  if (!grid || !eventBody || !latest || !counter || !resetButton || !downloadButton) return;

  const locations = {
    1: 'Top left', 2: 'Top middle', 3: 'Top right',
    4: 'Bottom left', 5: 'Bottom middle', 6: 'Bottom right'
  };
  const events = [];
  const products = Array.from(grid.querySelectorAll('button[data-position]'));

  function node(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = String(text);
    return result;
  }

  function demoEvent(button) {
    const position = Number(button.dataset.position);
    return {
      session_id: 'DEMO-LOCAL',
      click_order: events.length + 1,
      product_code: button.dataset.model,
      category: button.dataset.category,
      colour: button.dataset.colour,
      screen_location: position,
      price_usd: Number(button.dataset.price),
      page_number: 1,
      timestamp_utc: new Date().toISOString()
    };
  }

  function details(container, event) {
    container.replaceChildren();
    container.appendChild(node('span', 'demo-latest-title', 'LAST CLICK · EVENT ' + event.click_order));
    const list = node('dl', 'demo-fields');
    const fields = [
      ['Session', event.session_id],
      ['Product', event.product_code],
      ['Category', event.category],
      ['Colour', event.colour],
      ['Position', event.screen_location + ' · ' + locations[event.screen_location]],
      ['Price', '$' + event.price_usd.toFixed(2)],
      ['Page', event.page_number]
    ];
    for (const [key, value] of fields) {
      list.appendChild(node('dt', '', key));
      list.appendChild(node('dd', '', value));
    }
    container.appendChild(list);
  }

  function render() {
    counter.textContent = String(events.length);
    const disabled = events.length === 0;
    resetButton.disabled = disabled;
    downloadButton.disabled = disabled;
    eventBody.replaceChildren();
    if (disabled) {
      const row = node('tr', '');
      const cell = node('td', 'demo-empty', 'No clicks yet');
      cell.colSpan = 4;
      row.appendChild(cell);
      eventBody.appendChild(row);
      latest.textContent = 'Choose a product to see the first recorded event.';
      return;
    }
    for (const event of events) {
      const row = node('tr', '');
      if (event === events[events.length - 1]) row.classList.add('is-new');
      const values = [
        String(event.click_order),
        event.product_code,
        locations[event.screen_location],
        '$' + event.price_usd.toFixed(2)
      ];
      for (const value of values) row.appendChild(node('td', '', value));
      eventBody.appendChild(row);
    }
    details(latest, events[events.length - 1]);
  }

  function choose(button) {
    for (const product of products) product.classList.remove('is-last-clicked');
    button.classList.add('is-last-clicked');
    events.push(demoEvent(button));
    render();
  }

  function clear() {
    events.length = 0;
    for (const product of products) product.classList.remove('is-last-clicked');
    render();
  }

  function csvValue(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
  }

  function downloadCsv() {
    if (!events.length) return;
    const headings = [
      'session_id', 'click_order', 'product_code', 'category', 'colour',
      'screen_location', 'price_usd', 'page_number', 'timestamp_utc'
    ];
    const rows = [headings.join(',')];
    for (const event of events) rows.push(headings.map(name => csvValue(event[name])).join(','));
    const blob = new Blob([rows.join('\r\n') + '\r\n'], {type: 'text/csv;charset=utf-8'});
    const objectUrl = URL.createObjectURL(blob);
    const link = node('a', '');
    link.href = objectUrl;
    link.download = 'demo-shopping-clicks.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Release the object URL after the browser begins downloading.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  for (const product of products) {
    product.addEventListener('click', () => choose(product));
  }
  resetButton.addEventListener('click', clear);
  downloadButton.addEventListener('click', downloadCsv);
  render();
})();
