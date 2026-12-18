# Astronomical Methodology & Boundary Conventions

Different online Chinese astrology calculators frequently return conflicting Year, Month, or Hour pillars for identical birth timestamps. A technical breakdown of these discrepancies is documented in [Why BaZi Calculators Disagree](https://xuanseal.com/blog/why-bazi-calculators-disagree) and on the [XuanSeal methodology page](https://xuanseal.com/methodology).

## 1. Exact Solar-Term Cutoffs (315° Solar Longitude)

- **Year Pillar**: Switches at the exact astronomical instant of **Li Chun (立春)**, when apparent geocentric solar longitude reaches **315°**, rather than midnight on January 1 or Lunar New Year.
- **Month Pillar**: Switches at the 12 month-opening solar terms (*Jie*, 节), every 30° of solar longitude starting from Li Chun (315° → 345° → 15° → …).
- **Honest Boundary Detection**: When an input omits birth time or UTC offset on a solar-term transition date, `xuanseal-bazi-mcp` explicitly returns a boundary ambiguity warning instead of silently picking a pillar.

## 2. Explicit UTC Offset & True Solar Time

Host-machine timezone differences are a common source of silent bugs in date libraries. `xuanseal-bazi-mcp` performs explicit UTC-offset arithmetic so every test produces identical output under `TZ=UTC`, `TZ=America/New_York`, and `TZ=Asia/Shanghai`.

For geographic birthplaces far east or west of their civil timezone meridian (for example, Urumqi at 87.6°E vs. Beijing Standard Time at 120°E — a −129.6 minute mean solar offset), longitude adjustment and the equation of time can move a birth timestamp across a two-hour Chinese branch (*Shichen*) boundary. The web implementation at [XuanSeal](https://xuanseal.com/) documents this adjustment in [its methodology notes](https://xuanseal.com/methodology).

## 3. Late Zi Hour (23:00–23:59)

Calendar schools differ on whether 23:00–23:59 advances the Day Pillar immediately or only at 00:00. `xuanseal-bazi-mcp` surfaces the convention transparently so downstream AI workflows can verify edge-case timestamps rather than guessing.
