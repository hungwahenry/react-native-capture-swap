#import "CaptureSwapView.h"

#import <react/renderer/components/CaptureSwapSpec/ComponentDescriptors.h>
#import <react/renderer/components/CaptureSwapSpec/EventEmitters.h>
#import <react/renderer/components/CaptureSwapSpec/Props.h>
#import <react/renderer/components/CaptureSwapSpec/RCTComponentViewHelpers.h>

#import "CaptureSwapSwiftBridge.h"

using namespace facebook::react;

@implementation CaptureSwapView {
  CaptureSwapHostView *_host;
  NSNumber *_lastReportedActive;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<CaptureSwapViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const CaptureSwapViewProps>();
    _props = defaultProps;

    // Plain subview, not contentView: child frames are relative to bounds,
    // while contentView is inset by padding/border.
    _host = [[CaptureSwapHostView alloc] initWithFrame:self.bounds];
    [self addSubview:_host];

    __weak CaptureSwapView *weakSelf = self;
    _host.onActiveResolved = ^(BOOL active) {
      [weakSelf reportActive:active];
    };
  }
  return self;
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  _host.frame = self.bounds;
}

- (void)updateProps:(Props::Shared const &)props oldProps:(Props::Shared const &)oldProps
{
  const auto &newViewProps = *std::static_pointer_cast<CaptureSwapViewProps const>(props);
  _host.swapEnabled = newViewProps.enabled;

  [super updateProps:props oldProps:oldProps];
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];
  // Layout may have run before the event emitter or window was available.
  [_host setNeedsLayout];
}

- (void)reportActive:(BOOL)active
{
  if (!self.window || !_eventEmitter || (_lastReportedActive && _lastReportedActive.boolValue == active)) {
    return;
  }
  _lastReportedActive = @(active);
  std::static_pointer_cast<const CaptureSwapViewEventEmitter>(_eventEmitter)->onActiveChange({.active = (bool)active});
}

#pragma mark - Slots (0 = replacement, 1 = visible)

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [[_host containerForSlot:index] addSubview:childComponentView];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [childComponentView removeFromSuperview];
}

- (void)prepareForRecycle
{
  [super prepareForRecycle];
  _host.swapEnabled = YES;
  _lastReportedActive = nil;
}

@end
