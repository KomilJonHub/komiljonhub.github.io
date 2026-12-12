(() => {
  'use strict';

  const repository = 'https://github.com/KomilJonHub/Cybersecurity-Portfolio/blob/main/';
  const paths = {
    splunk: repository + '04_SIEM_Log_Analysis/Lab07_Splunk_Statistical_Processing/screenshots/L1S1.png',
    network: repository + '04_SIEM_Log_Analysis/Lab02_Passive_Scanning_Wireshark/screenshots/',
    grc: repository + '01_GRC_Compliance/Lab02_Botium_Toys_Risk_Assessment/Controls%20and%20compliance%20checklist.pdf',
    permissions: repository + '02_Linux_Windows_Security/Lab04_File_Permissions/File%20permissions%20in%20Linux.pdf',
    hardening: repository + '02_Linux_Windows_Security/Lab03_Performing_System_Hardening/screenshots/',
    journal: repository + '05_Incident_Response_Forensics/Lab02_Incident_Handler_Journal/Incident%20handler%27s%20journal.pdf'
  };

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function sourceLink(label, url) {
    const link = node('a', 'ef-source', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function figure(title, options, render) {
    const root = node('figure', 'ef');
    const caption = node('figcaption', 'ef-title', title);
    const group = node('div', 'ef-choices');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title + ' options');
    const content = node('div', 'ef-panel');
    const announcement = node('span', 'ef-sr');
    announcement.setAttribute('role', 'status');
    const buttons = options.map((label, index) => {
      const button = node('button', 'ef-choice', label);
      button.type = 'button';
      button.addEventListener('click', () => select(index, true));
      group.append(button);
      return button;
    });
    function select(index, announce) {
      buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
      content.replaceChildren();
      const summary = render(index, content);
      if (announce) announcement.textContent = summary;
    }
    root.append(caption, group, content, announcement);
    select(0, false);
    return root;
  }

  // First eight Personal-category cells in the named L1S1 result table.
  const buckets = [
    ['19:00', 2], ['19:30', 3], ['20:00', 2], ['20:30', 3],
    ['21:00', 4], ['21:30', 1], ['22:00', 0], ['22:30', 0]
  ];

  function splunk() {
    return figure('Usage events in Splunk', ['Chart', 'Data table'], (index, panel) => {
      const title = 'Personal usage · Oct 2, 2025';
      panel.append(node('p', 'ef-subhead', title));
      if (index === 0) {
        const chart = node('div', 'ef-chart');
        chart.setAttribute('role', 'img');
        chart.setAttribute('aria-label', 'Personal usage events in eight half-hour buckets, 19:00 through 22:30. Counts are 2, 3, 2, 3, 4, 1, 0 and 0.');
        for (const [time, count] of buckets) {
          const column = node('div', 'ef-column');
          column.setAttribute('aria-hidden', 'true');
          const track = node('div', 'ef-track');
          const bar = node('span', 'ef-bar');
          bar.style.setProperty('--ef-height', (count * 13) + 'px');
          track.append(node('span', 'ef-value', String(count)), bar);
          column.append(track, node('span', 'ef-time', time));
          chart.append(column);
        }
        panel.append(chart);
      } else {
        const table = node('table', 'ef-table');
        table.append(node('caption', 'ef-sr', title + ' per half-hour'));
        const header = table.createTHead().insertRow();
        ['Time', 'Events'].forEach(label => {
          const cell = node('th', '', label);
          cell.scope = 'col';
          header.append(cell);
        });
        const body = table.createTBody();
        buckets.forEach(([time, count]) => {
          const row = body.insertRow();
          const heading = node('th', '', time);
          heading.scope = 'row';
          row.append(heading, node('td', '', String(count)));
        });
        panel.append(table);
      }
      panel.append(node('p', 'ef-note', 'First eight half-hour buckets from the 24-hour search.'),
        sourceLink('Open original Splunk result', paths.splunk));
      return index === 0 ? 'Chart shown. The highest count was 4 events at 21:00.' : 'Table shown with eight half-hour event counts.';
    });
  }

  function network() {
    return figure('Replay the firewall test', ['Before the rule', 'After the rule'], (index, panel) => {
      const blocked = index === 1;
      const readout = node('div', 'ef-readout');
      const metric = node('p', 'ef-metric', blocked ? '0 of 4' : '4 of 4');
      metric.append(node('span', '', 'echo requests received replies'));
      const packets = node('span', 'ef-packets' + (blocked ? ' ef-blocked' : ''));
      packets.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 4; i++) {
        const packet = node('i', 'ef-packet', blocked ? '×' : '✓');
        packet.style.setProperty('--ef-delay', (i * 55) + 'ms');
        packets.append(packet);
      }
      readout.append(metric, packets);
      const observation = blocked ? 'Windows blocked inbound echo requests. The repeated Kali-to-Windows ping received no replies.' : 'Kali sent four echo requests to the Windows VM. Windows replied to all four.';
      panel.append(readout, node('p', 'ef-note', observation),
        sourceLink('Open the recorded test', paths.network + (blocked ? '6.png' : '3.png')));
      return observation;
    });
  }

  const findings = [
    ['Data access', 'Employees could access all internally stored data.', 'Define roles and restrict sensitive data to the people who need it.'],
    ['Backups', 'The retailer had no backups of critical data or disaster recovery plan.', 'Back up critical data, test restores and assign recovery responsibilities.'],
    ['Passwords', 'A password policy existed, but its requirements were weak.', 'Strengthen password requirements, centralize password management and evaluate multifactor authentication.']
  ];

  function controls() {
    return figure('Explore the control review', findings.map(item => item[0]), (index, panel) => {
      const [label, observation, action] = findings[index];
      const details = node('dl', 'ef-findings');
      details.append(node('dt', '', 'Observed in the scenario'), node('dd', '', observation),
        node('dt', '', 'My recommendation'), node('dd', '', action));
      panel.append(details, sourceLink('Open completed controls checklist', paths.grc));
      return label + '. ' + observation + ' Recommendation. ' + action;
    });
  }

  function permissions() {
    const results = [
      ['.project_x.txt', 'r--r-----', 'The owner and group can read the archive. Neither can change it, and other users have no access.'],
      ['drafts/', 'drwx------', 'Only the owner can browse this directory. I verified the final permissions after removing group access.']
    ];
    return figure('Who has access?', ['Hidden archive', 'Drafts folder'], (index, panel) => {
      const [name, mode, explanation] = results[index];
      panel.append(node('p', 'ef-subhead', name), node('code', 'ef-permissions', mode),
        node('p', 'ef-note', explanation), sourceLink('Open the permissions report', paths.permissions));
      return name + ' ' + explanation;
    });
  }

  function hardening() {
    const checks = [
      ['Checking a driver', 'Device Manager reported that the best driver was already installed. I left the driver in place.', '2.png'],
      ['Restoring a local address', 'In the Linux VM, a changed hosts-file entry broke the connection. After I restored the entry, the same request successfully downloaded the page.', '5.png']
    ];
    return figure('How I checked each change', ['Windows', 'Linux'], (index, panel) => {
      const [title, observation, image] = checks[index];
      panel.append(node('p', 'ef-subhead', title), node('p', 'ef-note', observation),
        sourceLink('View the lab screenshot', paths.hardening + image));
      return observation;
    });
  }

  function journal() {
    const entries = [
      ['Ransomware', 'A phishing email led to encrypted healthcare data. I documented the impact and recommended staff training and stronger endpoint protection.'],
      ['Phishing', 'I checked a suspicious attachment with VirusTotal and recorded the malicious result and my recommendations for email filtering.'],
      ['Escalation', 'A workstation showed unauthorized installations after a download. I documented a handoff to the next support level for containment planning.'],
      ['Retail', 'A web application exposed customer orders. I recommended authorization checks on sensitive pages and monitoring for unusual access.']
    ];
    return figure('Course scenarios', entries.map(entry => entry[0]), (index, panel) => {
      const description = entries[index][1];
      panel.append(node('p', 'ef-note', description), sourceLink('Read the original journal', paths.journal));
      return description;
    });
  }

  const figures = new Map([
    ['splunk', splunk], ['network', network], ['grc', controls],
    ['permissions', permissions], ['hardening', hardening], ['journal', journal]
  ]);
  window.createEvidenceFigure = projectId => figures.get(projectId)?.() ?? null;
})();
