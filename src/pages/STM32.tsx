import { Page, ProjectHead, Block } from "../components";

export default function STM32() {
  return (
    <Page>
      <ProjectHead
        title="STM32 assembly labs"
        line="Coursework from Microcontroller Architecture (ESET 349): ARM Cortex-M4 assembly on the STM32F401RE, written against the registers with no HAL or vendor libraries."
        facts={[["Type", "Coursework"], ["Board", "STM32F401RE"], ["Language", "ARM assembly"]]}
        links={[{ href: "https://github.com/Dattam327/STM32-Assembly-Mechatronics", label: "Repository" }]}
      />
      <Block title="What's in it">
        <ul className="plain">
          <li>GPIO configuration and control by writing peripheral registers directly.</li>
          <li>Input polling and output control loops for sensors and indicators.</li>
          <li>Multi-sensor decision logic in assembly, documented lab by lab.</li>
        </ul>
        <p className="note">The repository lists its known limits. For C on the same family of chips, see the <a href="#/projects/can-sniffer">CAN sniffer</a>.</p>
      </Block>
    </Page>
  );
}
