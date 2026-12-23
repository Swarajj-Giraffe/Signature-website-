import {useEffect, useState} from 'react';
import {VStack} from '@astryxdesign/core/Layout';
import {Grid} from '@astryxdesign/core/Grid';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Divider} from '@astryxdesign/core/Divider';

/* What the Nashik bakery can do, from the live site's "Why Signature Foods" and "Food services" pages.
   Only claims without figures are used; figures wait for approval (see the report). */
const CAPS = [
  {id: 'production', label: 'Production', scene: 'press', img: 'line-robot-arm-712', alt: 'A robot arm stacking flatbreads on the packing line in Nashik',
    title: 'An automated line, checked by cameras',
    body: 'Bespoke production lines bake with little manual handling, and cameras reject any bread that is out of shape.',
    points: ['Automated plant built to international standards', 'Camera checks on every bread', 'Indian and continental breads on our own lines'],
    more: 'Dough is pressed, baked and cooled on one line, so every bread in an order is made the same way, whichever family it comes from.'},
  {id: 'packaging', label: 'Packaging', img: 'line-conveyor-692', alt: 'Stacks of tortillas riding a conveyor towards packing',
    title: 'Sealed packs that keep bread fresh',
    body: 'Breads are packed in hermetically sealed pouches with modified-atmosphere packaging, so they reach your kitchen fresh.',
    points: ['Hermetically sealed pouches', 'Modified-atmosphere packaging (MAP)', 'Frozen or ambient packs'],
    more: 'Packs are sealed straight off the line and sent frozen or ambient, to suit the way your kitchen stores bread.'},
  {id: 'clean-room', label: 'Clean room', scene: 'clean', img: 'line-cooling-712', alt: 'Flatbreads cooling on the line before packing',
    title: 'Packed in a clean room',
    body: 'Short-life and long-life breads are packed and sealed in a clean room with filtered air.',
    points: ['Filtered-air packing and sealing', 'A fully vegetarian site', 'Regular audits by our team, customers and third parties'],
    more: 'The site holds BRCGS grade AA, FSSC 22000 and Halal certification.'},
  {id: 'chilled', label: 'Chilled and frozen', img: 'flatbread-pizzas-640', alt: 'Flatbread pizzas with fresh toppings',
    title: 'Chilled breads, filled and topped',
    body: 'A chilled unit makes chilled breads, including filled and topped flatbreads, and breads are quick-frozen in-house.',
    points: ['Chilled production unit', 'Filled and topped flatbreads', 'In-house quick freezing'],
    more: 'Chilled breads, filled and topped ones included, are made and quick-frozen on the same site.'},
  {id: 'custom', label: 'Made to order', img: 'wrap-platter-640', alt: 'A platter of filled tortilla wraps',
    title: 'Your bread, to your brief',
    body: 'Recipe, size, pack and shelf life are set to your menu, for food service, export or your own label.',
    points: ['Custom recipes and sizes', 'Your pack and your label', 'Shelf life set to how you store bread'],
    more: 'Tell us the dish, the size and how you store bread, and the bakery confirms what the line can make with your sample.'},
];

export function Capabilities() {
  const [tab, setTab] = useState(CAPS[0].id);
  useEffect(() => { dispatchEvent(new Event('scenes:scan')); }, [tab]);
  return (
    <VStack gap={6}>
      <TabList value={tab} onChange={setTab} hasDivider size="lg" role="tablist">
        {CAPS.map((c) => <Tab key={c.id} value={c.id} label={c.label} panelId={`cap-${c.id}`} />)}
      </TabList>
      {CAPS.map((c) => (
        <section key={c.id} id={`cap-${c.id}`} role="tabpanel" aria-label={c.label} hidden={c.id !== tab} className="caps__panel">
          <Grid columns={{minWidth: 400, max: 2}} gap={8} align="center">
            {'scene' in c && c.scene
              ? <figure className="st3d st3d--cap caps__ph" data-scene={c.scene}><div className="st3d__gl" role="img" aria-label={c.scene === 'press' ? 'A steel press plate coming down on balls of dough and pressing them into rounds' : 'A steel packing table under a filtered-air hood, with sealed packs sliding along it'} /><img className="st3d__fallback" src={`/img/${c.img}.webp`} alt={c.alt} width="712" height="441" loading="lazy" /></figure>
              : <figure className="print caps__ph"><img src={`/img/${c.img}.webp`} alt={c.alt} width="712" height="441" loading="lazy" /></figure>}
            <VStack gap={4}>
              <Heading level={3}>{c.title}</Heading>
              <Text as="p" type="large" color="secondary">{c.body}</Text>
              <Text as="p" color="secondary">{c.more}</Text>
              <Divider />
              <VStack gap={2}>
                {c.points.map((p) => <Text key={p} as="p">{p}</Text>)}
              </VStack>
            </VStack>
          </Grid>
        </section>
      ))}
    </VStack>
  );
}
