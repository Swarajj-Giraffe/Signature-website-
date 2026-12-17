import {renderToString} from 'react-dom/server';
import {Theme} from '@astryxdesign/core/theme';
import {fresh2goTheme} from './theme/fresh2go.js';
import {SampleForm} from './SampleForm';

export function render() {
  return renderToString(
    <Theme theme={fresh2goTheme} mode="light">
      <SampleForm />
    </Theme>,
  );
}
