<script>
  import LineChart from './lib/LineChart.svelte';
  import { usd, pct, clock } from './lib/format.js';

  let markets = $state([]);
  let updatedAt = $state(null);
  let loading = $state(true);
  let error = $state(null);
  let showTable = $state(false);

  async function load() {
    try {
      const res = await fetch('/api/markets');
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      markets = data.markets;
      updatedAt = data.updatedAt;
      error = null;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    load();
    const id = setInterval(load, 60_000); // refresh each minute
    return () => clearInterval(id);
  });
</script>

<main>
  <header>
    <div>
      <h1>Crypto Dashboard</h1>
      <p class="sub">
        7-day price · <span class="mono">{markets.length}</span> assets · via CoinGecko
      </p>
    </div>
    <div class="meta">
      {#if updatedAt}
        <span class="stamp mono">updated {clock(updatedAt)}</span>
      {/if}
      <button
        class="toggle"
        aria-pressed={showTable}
        onclick={() => (showTable = !showTable)}
      >
        {showTable ? 'Charts' : 'Table'}
      </button>
    </div>
  </header>

  {#if loading}
    <p class="state">Loading market data…</p>
  {:else if error && markets.length === 0}
    <p class="state error">Couldn't reach the API ({error}). Is the Go service running on :8080?</p>
  {:else if showTable}
    <table class="mono">
      <thead>
        <tr>
          <th class="left">Asset</th>
          <th>Price</th>
          <th>24h</th>
          <th>7d</th>
        </tr>
      </thead>
      <tbody>
        {#each markets as m (m.symbol)}
          <tr>
            <td class="left">
              <span class="swatch" style={`background:${m.color}`}></span>
              {m.label} <span class="muted">{m.symbol}</span>
            </td>
            <td>{usd(m.price)}</td>
            <td class:up={m.change24h >= 0} class:down={m.change24h < 0}>{pct(m.change24h)}</td>
            <td class:up={m.change7d >= 0} class:down={m.change7d < 0}>{pct(m.change7d)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <section class="grid">
      {#each markets as m (m.symbol)}
        <article class="card">
          <div class="card-head">
            <div>
              <span class="label">{m.label}</span>
              <span class="symbol mono">{m.symbol}</span>
            </div>
            <span
              class="change mono"
              class:up={m.change24h >= 0}
              class:down={m.change24h < 0}
            >
              {m.change24h >= 0 ? '▲' : '▼'} {pct(m.change24h)}
            </span>
          </div>
          <div class="price mono">{usd(m.price)}</div>
          <LineChart points={m.sparkline} color={m.color} spanDays={7} />
          <div class="card-foot mono">
            <span class="muted">7d</span>
            <span class:up={m.change7d >= 0} class:down={m.change7d < 0}>{pct(m.change7d)}</span>
          </div>
        </article>
      {/each}
    </section>
  {/if}

  <footer>
    Prices are indicative, delayed, and for demonstration only — not financial advice.
    Base has no native token; it is represented here by Aerodrome (AERO).
  </footer>
</main>

<style>
  main {
    max-width: 1080px;
    margin: 0 auto;
    padding: 28px 20px 48px;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }
  h1 {
    margin: 0;
    font-size: 22px;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 4px 0 0;
    color: var(--text-secondary);
    font-size: 13px;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .stamp {
    color: var(--text-muted);
    font-size: 12px;
  }
  .toggle {
    background: var(--surface-1);
    color: var(--text-secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 13px;
    cursor: pointer;
  }
  .toggle:hover {
    color: var(--text-primary);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }
  .card {
    background: var(--surface-1);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px 16px 12px;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 2px;
  }
  .label {
    font-weight: 600;
    font-size: 15px;
  }
  .symbol {
    color: var(--text-muted);
    font-size: 12px;
    margin-left: 6px;
  }
  .price {
    font-size: 26px;
    font-weight: 600;
    letter-spacing: -0.02em;
    margin: 2px 0 6px;
  }
  .change {
    font-size: 13px;
    font-weight: 600;
  }
  .card-foot {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    margin-top: 6px;
  }
  .muted {
    color: var(--text-muted);
  }
  .up {
    color: var(--good);
  }
  .down {
    color: var(--critical);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  th,
  td {
    padding: 10px 12px;
    text-align: right;
    border-bottom: 1px solid var(--border);
  }
  th {
    color: var(--text-secondary);
    font-weight: 500;
    font-size: 12px;
  }
  .left {
    text-align: left;
  }
  .swatch {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 3px;
    margin-right: 8px;
    vertical-align: middle;
  }

  .state {
    color: var(--text-secondary);
    padding: 40px 0;
    text-align: center;
  }
  .state.error {
    color: var(--critical);
  }
  footer {
    margin-top: 28px;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.5;
  }
</style>
