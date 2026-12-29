#import "CaptureSwapModule.h"

#import <React/RCTUtils.h>

#import "CaptureSwapSwiftBridge.h"

@implementation CaptureSwapModule {
  BOOL _secureCanvasAvailable;
}

RCT_EXPORT_MODULE(CaptureSwap)

// The capability probe creates a UITextField, which must happen on the main thread.
+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

- (instancetype)init
{
  if (self = [super init]) {
    __block BOOL available = NO;
    RCTUnsafeExecuteOnMainQueueSync(^{
      available = [CaptureSwapSecureCanvas probe];
    });
    _secureCanvasAvailable = available;
  }
  return self;
}

- (NSDictionary *)getCapability
{
  return [CaptureSwapCapabilityProvider capabilityWithSecureCanvasAvailable:_secureCanvasAvailable];
}

- (NSNumber *)setWindowProtectionEnabled:(BOOL)enabled
{
  return @NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeCaptureSwapSpecJSI>(params);
}

@end
