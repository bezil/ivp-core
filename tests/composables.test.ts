import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import { useIvpVerification } from '../src';

const Harness = defineComponent({
  setup() {
    return useIvpVerification();
  },
  template: '<button @click="verify({ subjectId: \'user_1\', intent: \'approve\', action: { type: \'deploy.production\' } })">Verify</button>'
});

describe('useIvpVerification', () => {
  it('initializes with empty state', () => {
    const wrapper = mount(Harness);

    expect(wrapper.vm.result).toBe(null);
    expect(wrapper.vm.loading).toBe(false);
    expect(wrapper.vm.error).toBe(null);
  });

  it('stores verification result', async () => {
    const wrapper = mount(Harness);

    await wrapper.find('button').trigger('click');
    await nextTick();

    expect(wrapper.vm.result?.verified).toBe(true);
    expect(wrapper.vm.loading).toBe(false);
  });

  it('resets state', async () => {
    const wrapper = mount(Harness);

    await wrapper.find('button').trigger('click');
    await nextTick();
    wrapper.vm.reset();

    expect(wrapper.vm.result).toBe(null);
    expect(wrapper.vm.loading).toBe(false);
    expect(wrapper.vm.error).toBe(null);
  });
});
