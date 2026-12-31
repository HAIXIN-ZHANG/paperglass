import { useState, type ReactNode } from 'react'
import { Badge, Button, Card, createToaster, Field, IconButton, Menu, MenuItem, MenuSeparator, Popover, Radio, RadioGroup, Skeleton, Switch, Tab, TabList, TabPanel, Tabs, TextArea, TextField, TextLink, Toaster, Tooltip } from 'paperglass'
import { Bars, Box, Dots, Glass, Letter, Page, Tick } from './signs.tsx'
import './example-order.css'

const news = createToaster()

const things = [
  { name: 'Breakfast cup', kind: 'Sand, 250 ml', count: 2, price: '56.00' },
  { name: 'Dinner plate', kind: 'Slate, 27 cm', count: 4, price: '128.00' },
  { name: 'Milk jug', kind: 'Sand, 400 ml', count: 1, price: '34.00' },
]

const Line = ({ children, strong }: { children: ReactNode; strong?: boolean }) => <div className={strong ? 'sum strong' : 'sum'}>{children}</div>

/** One order in the back office of a small shop. Everything a person can touch is from Paperglass. */
export function OrderPage() {
  const [sent, setSent] = useState(false)
  const send = () => {
    if (sent) return
    setSent(true)
    news.show({ title: 'Marked as sent', description: 'Mia gets an email with the link.', tone: 'success', action: { label: 'Undo', onClick: () => { setSent(false) } } })
  }

  return (
    <div className="order-page">
      <header className="top">
        <div className="only-small"><IconButton label="Pages"><Bars /></IconButton></div>
        <strong className="brand">Clay and Kiln</strong>
        <nav aria-label="Shop" className="only-wide">{['Orders', 'Products', 'Customers', 'Settings'].map((name) => <TextLink key={name} href={`#${name.toLowerCase()}`} aria-current={name === 'Orders' ? 'page' : undefined}>{name}</TextLink>)}</nav>
        <TextField type="search" aria-label="Search orders" placeholder="Search orders" icon={<Glass />} className="only-wide search" />
        <Menu align="end" trigger={<Button variant="plain">Lena</Button>}><MenuItem>Your account</MenuItem><MenuItem>Sign out</MenuItem></Menu>
      </header>

      <main>
        <TextLink href="#orders">All orders</TextLink>
        <div className="head">
          <div>
            <div className="title">
              <h1>Order 1042</h1>
              <Badge tone="success"><Tick />Paid</Badge>
              {sent ? <Badge tone="info">Sent</Badge> : <Badge tone="warning">Not sent yet</Badge>}
            </div>
            <p className="quiet">Placed by Mia Chen on 28 December</p>
          </div>
          <div className="actions">
            <Tooltip words="Print the label"><IconButton label="Print the label"><Page /></IconButton></Tooltip>
            {/* Not `disabled`: the button that was pressed would lose the focus. */}
            <Button aria-disabled={sent || undefined} onClick={send}>Mark as sent</Button>
            <Menu align="end" trigger={<IconButton label="More"><Dots /></IconButton>}>
              <MenuItem icon={<Page />}>Copy the link</MenuItem>
              <MenuItem icon={<Letter />} href="mailto:mia@example.com">Write to Mia</MenuItem>
              <MenuSeparator />
              <MenuItem tone="danger" onSelect={() => { news.show({ title: 'Not cancelled', description: 'This is only an example.', tone: 'danger' }) }}>Cancel the order</MenuItem>
            </Menu>
          </div>
        </div>

        <Tabs defaultValue="overview">
          <TabList label="Order 1042"><Tab value="overview">Overview</Tab><Tab value="messages" count={2}>Messages</Tab><Tab value="history">History</Tab></TabList>
          <TabPanel value="overview" className="columns">
            <div>
              <Card title="Items" action={<Popover align="end" trigger={<Button variant="plain">Two parcels</Button>} title="Two parcels"><p>The plates are large, so they travel on their own. Both arrive on the same day.</p></Popover>}>
                <ul className="things">
                  {things.map(({ name, kind, count, price }) => (
                    <li key={name}><span className="picture"><Box /></span><span><strong>{name}</strong><br /><span className="quiet">{kind}</span></span><span className="quiet">{count} ×</span><span className="price">{price}</span></li>
                  ))}
                </ul>
                <Line><span className="quiet">Delivery</span><span>6.50</span></Line>
                <Line strong><span>Total</span><span>224.50</span></Line>
              </Card>
              <Card title="Delivery">
                <RadioGroup label="Speed" defaultValue="standard">
                  <Radio value="standard" description="2 to 4 days, 6.50">Standard</Radio>
                  <Radio value="express" description="Tomorrow, 14.00">Express</Radio>
                  <Radio value="studio" description="From the studio, free">Pick up</Radio>
                </RadioGroup>
                <hr />
                <div>
                  <Switch defaultChecked description="The customer gets a link once it is sent.">Send tracking by email</Switch>
                  <Switch description="Somebody has to be at home.">Ask for a signature</Switch>
                </div>
              </Card>
            </div>
            <div>
              <Card title="Customer" action={<TextLink href="#customer">Edit</TextLink>}>
                <strong>Mia Chen</strong>
                <span>mia@example.com</span>
                <span>12 Harbour Lane<br />North Bay 2041</span>
              </Card>
              <Card title="Note">
                <Field label="For the team"><TextArea rows={3} placeholder="Only the team can read it." /></Field>
                <Button variant="secondary" style={{ alignSelf: 'flex-end' }} onClick={() => { news.show({ title: 'Note saved' }) }}>Save the note</Button>
              </Card>
              <Card title="Earlier orders" aria-busy="true">
                {['70%', '50%'].map((width) => <div key={width} className="waiting"><Skeleton kind="circle" /><div><Skeleton style={{ width }} /><Skeleton style={{ width: '40%' }} /></div></div>)}
              </Card>
            </div>
          </TabPanel>
          <TabPanel value="messages">Two messages from Mia.</TabPanel>
          <TabPanel value="history">Placed on 28 December.</TabPanel>
        </Tabs>
      </main>
      <Toaster queue={news} label="News" closeLabel="Close" />
    </div>
  )
}
