#import <UIKit/UIKit.h>

// Framework builds and static libraries expose the generated header differently.
#if __has_include(<CaptureSwap/CaptureSwap-Swift.h>)
#import <CaptureSwap/CaptureSwap-Swift.h>
#else
#import "CaptureSwap-Swift.h"
#endif
