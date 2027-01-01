/**
 * The Items the probes ask about: written for the benchmark, with the notes an estimator sees under
 * an Item. "See" opens a note this Item holds about another; "Referred to by" opens a note another
 * Item holds about this one, so its "there" is this Item and its "here" the other one.
 */
import type { Lang } from "../src/types";

type Text = Record<Lang, string>;
export type Place = "this_item" | "elsewhere";
export type ProbeItem = { id: string; text: Text; scope: Record<string, { text: Text; place: Place }> };

export const ITEMS: ProbeItem[] = [
  {
    id: "fire-alarm-panel",
    text: {
      de: `02.03.0010   1 St   Brandmelderzentrale
Brandmelderzentrale nach DIN EN 54-2 als Wandgerät mit integriertem Anzeige- und Bedienteil liefern, im Technikraum im UG montieren und anschließen. Ausgelegt für ca. 60 Teilnehmer in Ringbustechnik, 4 Alarmierungsbereiche, potenzialfreie Ausgänge für Störung und Alarm. Einschließlich Programmierung der Zentrale, Beschriftung und Auflegen der ankommenden Leitungen.

Siehe 02.03.0020 – Energieversorgung mit Akkus ist gesondert beschrieben.
Siehe 02.03.0090 – Zentralenprogrammierung hier kalkulieren; dort nur Einmessen, Adressieren und Funktionsprüfung.
Verweis von 02.03.0060 – Leitung verbindet die Zentrale mit Meldern und Handfeuermeldern.
Verweis von 02.03.0090 – Die Programmierung der Zentrale ist dort kalkuliert; hier nicht erneut.`,
      en: `02.03.0010   1 pc   Fire alarm control panel
Supply a fire alarm control panel to EN 54-2 as a wall unit with integrated display and operating panel, mount it in the plant room in the basement and connect it. Designed for approx. 60 devices on loops, 4 alarm zones, volt-free outputs for fault and alarm. Including programming of the panel, labelling and termination of the incoming cables.

See 02.03.0020 – Power supply with batteries is described separately.
See 02.03.0090 – Price the panel programming here; there only loop measurement, addressing and functional test.
Referred to by 02.03.0060 – The cable connects the panel with detectors and call points.
Referred to by 02.03.0090 – The programming of the panel is priced there; not again here.`,
    },
    scope: {
      wall_mounting: { text: { de: "Wandmontage der Zentrale", en: "Wall mounting of the panel" }, place: "this_item" },
      cable_termination: { text: { de: "Auflegen der ankommenden Leitungen", en: "Termination of the incoming cables" }, place: "this_item" },
      panel_programming: { text: { de: "Programmierung der Zentrale", en: "Programming of the panel" }, place: "this_item" },
      batteries: { text: { de: "Montage der Energieversorgung mit Akkus", en: "Mounting of the power supply with batteries" }, place: "elsewhere" },
      cable_laying: { text: { de: "Verlegen der Melderleitungen", en: "Laying of the detector cables" }, place: "elsewhere" },
      device_addressing: { text: { de: "Adressieren und Prüfen der Melder", en: "Addressing and testing of the detectors" }, place: "elsewhere" },
    },
  },
  {
    id: "distribution-board",
    text: {
      de: `03.01.0040   1 St   Unterverteilung UV 2.1
Unterverteilung als Wandverteiler, Schutzklasse II, 5-reihig, werkseitig bestückt und verdrahtet mit 1 Hauptschalter, 6 FI-Schutzschaltern und 36 Leitungsschutzschaltern, liefern und im Elektroraum im 2. OG montieren. Einschließlich Auflegen von 42 abgehenden Leitungen auf Reihenklemmen, Beschriftung und Stromkreisverzeichnis.

Siehe 03.01.0010 – Verlegen und Auflegen der Zuleitung sind gesondert beschrieben.
Siehe 03.09.0010 – Messungen nach DIN VDE 0100-600 sind gesondert beschrieben.
Verweis von 03.02.0010 – Das Auflegen der Stromkreisleitungen ist dort kalkuliert; hier nur Verlegen.
Verweis von 03.01.0050 – Brandschottung oberhalb der Verteilung ist hier enthalten.`,
      en: `03.01.0040   1 pc   Sub-distribution board UV 2.1
Supply a wall-mounted distribution board, protection class II, 5 rows, factory-fitted and wired with 1 main switch, 6 RCDs and 36 circuit breakers, and mount it in the electrical room on the 2nd floor. Including termination of 42 outgoing cables on terminal blocks, labelling and circuit directory.

See 03.01.0010 – Laying and termination of the supply cable are described separately.
See 03.09.0010 – Measurements to DIN VDE 0100-600 are described separately.
Referred to by 03.02.0010 – The termination of the circuit cables is priced there; here only laying.
Referred to by 03.01.0050 – Fire stopping above the board is included here.`,
    },
    scope: {
      board_mounting: { text: { de: "Wandmontage der Verteilung", en: "Wall mounting of the board" }, place: "this_item" },
      circuit_termination: { text: { de: "Auflegen der 42 abgehenden Leitungen", en: "Termination of the 42 outgoing cables" }, place: "this_item" },
      labelling: { text: { de: "Beschriftung und Stromkreisverzeichnis", en: "Labelling and circuit directory" }, place: "this_item" },
      supply_cable: { text: { de: "Auflegen der Zuleitung", en: "Termination of the supply cable" }, place: "elsewhere" },
      measurements: { text: { de: "Messungen nach DIN VDE 0100-600", en: "Measurements to DIN VDE 0100-600" }, place: "elsewhere" },
      fire_stopping: { text: { de: "Brandschottung oberhalb der Verteilung", en: "Fire stopping above the board" }, place: "elsewhere" },
    },
  },
  {
    id: "circulation-pump",
    text: {
      de: `05.02.0030   1 St   Heizungsumwälzpumpe austauschen
Vorhandene Heizungsumwälzpumpe DN 50, ca. 35 kg, in der Heizzentrale im UG demontieren und entsorgen. Hocheffizienzpumpe DN 50 PN 6/10 mit Flanschanschluss liefern und in die vorhandene Rohrleitung einbauen, einschließlich Dichtungen, Schrauben und Wärmedämmschale sowie Entleeren, Füllen und Entlüften des Heizkreises.

Siehe 05.02.0040 – Absperrklappen sind gesondert beschrieben.
Siehe 05.06.0020 – Elektrischer Anschluss der Pumpe erfolgt durch das Gewerk Elektro.
Verweis von 05.02.0040 – Entleeren und Füllen des Heizkreises sind dort kalkuliert; hier nicht erneut.
Verweis von 05.08.0010 – Hydraulischer Abgleich ist hier enthalten.`,
      en: `05.02.0030   1 pc   Replace heating circulation pump
Dismantle and dispose of the existing heating circulation pump DN 50, approx. 35 kg, in the boiler room in the basement. Supply a high-efficiency pump DN 50 PN 6/10 with flanged connection and install it in the existing pipework, including gaskets, bolts and insulation shell as well as draining, filling and venting the heating circuit.

See 05.02.0040 – Butterfly valves are described separately.
See 05.06.0020 – The pump is connected electrically by the electrical trade.
Referred to by 05.02.0040 – Draining and filling of the heating circuit are priced there; not again here.
Referred to by 05.08.0010 – Hydraulic balancing is included here.`,
    },
    scope: {
      dismantling: { text: { de: "Demontage und Entsorgung der alten Pumpe", en: "Dismantling and disposal of the old pump" }, place: "this_item" },
      draining_filling: { text: { de: "Entleeren und Füllen des Heizkreises", en: "Draining and filling of the heating circuit" }, place: "this_item" },
      insulation_shell: { text: { de: "Anbringen der Wärmedämmschale", en: "Fitting of the insulation shell" }, place: "this_item" },
      butterfly_valves: { text: { de: "Einbau der Absperrklappen", en: "Installation of the butterfly valves" }, place: "elsewhere" },
      electrical_connection: { text: { de: "Elektrischer Anschluss der Pumpe", en: "Electrical connection of the pump" }, place: "elsewhere" },
      hydraulic_balancing: { text: { de: "Hydraulischer Abgleich", en: "Hydraulic balancing" }, place: "elsewhere" },
    },
  },
];
