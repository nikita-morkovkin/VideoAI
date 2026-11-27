import { VERTICAL_SAFE_ZONE } from '../constants/vertical-safe-zone.constant';

export const getSafeAreaStyle = () => ({
  position: 'absolute' as const,
  top: VERTICAL_SAFE_ZONE.TOP,
  bottom: VERTICAL_SAFE_ZONE.BOTTOM,
  left: VERTICAL_SAFE_ZONE.LEFT,
  right: VERTICAL_SAFE_ZONE.RIGHT,
});
