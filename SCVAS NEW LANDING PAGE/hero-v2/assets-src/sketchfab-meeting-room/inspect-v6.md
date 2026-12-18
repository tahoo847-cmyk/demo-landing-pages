
 OVERVIEW
 ────────────────────────────────────────────
| key                | value                                                            |
| ---                | ---                                                              |
| version            | 2.0                                                              |
| generator          | glTF-Transform v4.5.1                                            |
| extensionsUsed     | EXT_meshopt_compression, EXT_texture_webp, KHR_mesh_quantization |
| extensionsRequired | EXT_meshopt_compression, EXT_texture_webp, KHR_mesh_quantization |



 SCENES
 ────────────────────────────────────────────
| #   | name            | rootName | bboxMin                       | bboxMax                    | renderVertexCount¹ | uploadVertexCount | uploadNaiveVertexCount |
| --- | ---             | ---      | ---                           | ---                        | ---                | ---               | ---                    |
| 0   | Sketchfab_Scene | Object_4 | -3.84267, -0.02133, -21.99361 | 4.55815, 3.13604, -2.59361 | 1,133,988          | 608,405           | 608,405                |

¹ Expected number of vertices processed by the vertex shader for one render
  pass, without considering the vertex cache.

² Expected number of vertices uploaded to GPU, assuming each Accessor
  is uploaded only once. Actual number uploaded may be higher, 
  dependent on the implementation and vertex buffer layout.

³ Expected number of vertices uploaded to GPU, assuming each Primitive
  is uploaded once, duplicating vertex attributes shared among Primitives.



 MESHES
 ────────────────────────────────────────────
| #   | name        | mode      | meshPrimitives | glPrimitives | vertices | indices | attributes                                             | instances | size¹     |
| --- | ---         | ---       | ---            | ---          | ---      | ---     | ---                                                    | ---       | ---       |
| 0   | Object_0    | TRIANGLES | 1              | 1,105        | 1,800    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 37.23 KB  |
| 1   | Object_1    | TRIANGLES | 1              | 6            | 13       | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 257 Bytes |
| 2   | Object_2    | TRIANGLES | 1              | 1,274        | 1,967    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 25.35 KB  |
| 3   | Object_3    | TRIANGLES | 1              | 21           | 31       | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 405 Bytes |
| 4   | Object_4    | TRIANGLES | 1              | 4            | 6        | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 126 Bytes |
| 5   | Object_8    | TRIANGLES | 1              | 8            | 16       | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 192 Bytes |
| 6   | Object_346  | TRIANGLES | 1              | 2            | 4        | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 48 Bytes  |
| 7   | Object_372  | TRIANGLES | 1              | 744          | 396      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 8.03 KB   |
| 8   | Object_375  | TRIANGLES | 1              | 196          | 164      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 2.65 KB   |
| 9   | Object_1590 | TRIANGLES | 1              | 249          | 188      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 4.69 KB   |
| 10  | Object_1591 | TRIANGLES | 1              | 223          | 125      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 3.46 KB   |
| 11  | Object_1592 | TRIANGLES | 1              | 6            | 12       | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 192 Bytes |
| 12  | Object_1757 | TRIANGLES | 1              | 190          | 77       | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 1.83 KB   |
| 13  | Object_1758 | TRIANGLES | 1              | 464          | 123      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 3.89 KB   |
| 14  | Object_1759 | TRIANGLES | 1              | 174          | 277      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 3.54 KB   |
| 15  | Object_1761 | TRIANGLES | 1              | 561          | 633      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 9.06 KB   |
| 16  | Object_1805 | TRIANGLES | 1              | 1,122        | 710      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 18.8 KB   |
| 17  | Object_1806 | TRIANGLES | 1              | 380          | 428      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 9.56 KB   |
| 18  | Object_1807 | TRIANGLES | 1              | 2,188        | 704      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 22.28 KB  |
| 19  | Object_1808 | TRIANGLES | 1              | 1,256        | 488      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 13.88 KB  |
| 20  | Object_1814 | TRIANGLES | 1              | 822          | 299      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 7.62 KB   |
| 21  | Object_1815 | TRIANGLES | 1              | 687          | 310      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 8.15 KB   |
| 22  | Object_1816 | TRIANGLES | 1              | 804          | 394      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 9.95 KB   |
| 23  | Object_1820 | TRIANGLES | 1              | 480          | 247      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 6.09 KB   |
| 24  | Object_1821 | TRIANGLES | 1              | 702          | 356      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 8.84 KB   |
| 25  | Object_1831 | TRIANGLES | 1              | 6,630        | 1,185    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 55.19 KB  |
| 26  | Object_5    | TRIANGLES | 1              | 4,623        | 6,112    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 82.75 KB  |
| 27  | Object_7    | TRIANGLES | 1              | 5,444        | 8,239    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 106.81 KB |
| 28  | Object_38   | TRIANGLES | 1              | 10,656       | 8,304    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 138.67 KB |
| 29  | Object_86   | TRIANGLES | 1              | 56,092       | 162,140  | u32     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 3.43 MB   |
| 30  | Object_87   | TRIANGLES | 1              | 66,184       | 198,536  | u32     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 4.17 MB   |
| 31  | Object_158  | TRIANGLES | 1              | 16,752       | 8,472    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 176.76 KB |
| 32  | Object_182  | TRIANGLES | 1              | 2,064        | 1,320    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 24.26 KB  |
| 33  | Object_206  | TRIANGLES | 1              | 4,800        | 2,304    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 49.54 KB  |
| 34  | Object_230  | TRIANGLES | 1              | 8,376        | 5,424    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 99.07 KB  |
| 35  | Object_254  | TRIANGLES | 1              | 2,120        | 944      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 21.22 KB  |
| 36  | Object_258  | TRIANGLES | 1              | 7,984        | 14,016   | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 174.05 KB |
| 37  | Object_259  | TRIANGLES | 1              | 3,440        | 6,096    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 75.5 KB   |
| 38  | Object_260  | TRIANGLES | 1              | 7,312        | 5,872    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 96.72 KB  |
| 39  | Object_261  | TRIANGLES | 1              | 288          | 748      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 8.46 KB   |
| 40  | Object_262  | TRIANGLES | 1              | 17,459       | 19,063   | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 276.32 KB |
| 41  | Object_347  | TRIANGLES | 1              | 32           | 72       | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 1.42 KB   |
| 42  | Object_358  | TRIANGLES | 1              | 40           | 80       | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 1.6 KB    |
| 43  | Object_359  | TRIANGLES | 1              | 2,568        | 2,750    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 40.16 KB  |
| 44  | Object_361  | TRIANGLES | 1              | 344          | 540      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 11.24 KB  |
| 45  | Object_362  | TRIANGLES | 1              | 640          | 1,268    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 25.4 KB   |
| 46  | Object_364  | TRIANGLES | 1              | 48           | 92       | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 1.12 KB   |
| 47  | Object_374  | TRIANGLES | 1              | 164          | 424      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 4.8 KB    |
| 48  | Object_377  | TRIANGLES | 1              | 3,272        | 4,544    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 60.53 KB  |
| 49  | Object_378  | TRIANGLES | 1              | 164          | 440      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 4.94 KB   |
| 50  | Object_379  | TRIANGLES | 1              | 56           | 116      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 1.38 KB   |
| 51  | Object_380  | TRIANGLES | 1              | 1,032        | 1,407    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 18.86 KB  |
| 52  | Object_382  | TRIANGLES | 1              | 504          | 1,512    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 16.63 KB  |
| 53  | Object_383  | TRIANGLES | 1              | 33,324       | 23,014   | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 407.07 KB |
| 54  | Object_384  | TRIANGLES | 1              | 2,336        | 3,728    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 47.57 KB  |
| 55  | Object_385  | TRIANGLES | 1              | 192          | 540      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 6.01 KB   |
| 56  | Object_392  | TRIANGLES | 1              | 576          | 576      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 8.64 KB   |
| 57  | Object_394  | TRIANGLES | 1              | 276          | 252      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 3.92 KB   |
| 58  | Object_395  | TRIANGLES | 1              | 216          | 240      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 3.46 KB   |
| 59  | Object_396  | TRIANGLES | 1              | 264          | 288      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 4.18 KB   |
| 60  | Object_397  | TRIANGLES | 1              | 24           | 48       | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 768 Bytes |
| 61  | Object_398  | TRIANGLES | 1              | 1,008        | 1,064    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 24.14 KB  |
| 62  | Object_399  | TRIANGLES | 1              | 348          | 544      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 11.34 KB  |
| 63  | Object_421  | TRIANGLES | 1              | 584          | 708      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 15.54 KB  |
| 64  | Object_422  | TRIANGLES | 1              | 2,064        | 1,144    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 31.83 KB  |
| 65  | Object_423  | TRIANGLES | 1              | 2,236        | 2,076    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 48.71 KB  |
| 66  | Object_424  | TRIANGLES | 1              | 1,200        | 1,448    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 31.82 KB  |
| 67  | Object_657  | TRIANGLES | 1              | 352          | 960      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 10.75 KB  |
| 68  | Object_660  | TRIANGLES | 1              | 2,240        | 6,576    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 72.62 KB  |
| 69  | Object_1033 | TRIANGLES | 1              | 1,968        | 1,568    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:u16_norm | 1         | 32.19 KB  |
| 70  | Object_1080 | TRIANGLES | 1              | 45           | 102      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 2 KB      |
| 71  | Object_1081 | TRIANGLES | 1              | 2,376        | 1,344    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 26.35 KB  |
| 72  | Object_1085 | TRIANGLES | 1              | 2,232        | 1,104    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 32.16 KB  |
| 73  | Object_1091 | TRIANGLES | 1              | 3,744        | 5,850    | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 121.91 KB |
| 74  | Object_1092 | TRIANGLES | 1              | 23,493       | 46,002   | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 554.98 KB |
| 75  | Object_1099 | TRIANGLES | 1              | 630          | 432      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 7.67 KB   |
| 76  | Object_1148 | TRIANGLES | 1              | 1,110        | 495      | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 15.07 KB  |
| 77  | Object_1149 | TRIANGLES | 1              | 12,228       | 8,937    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 153.8 KB  |
| 78  | Object_1155 | TRIANGLES | 1              | 25,872       | 15,708   | u16     | NORMAL:i8_norm, POSITION:i16_norm, TEXCOORD_0:f32      | 1         | 422.27 KB |
| 79  | Object_1163 | TRIANGLES | 1              | 1,050        | 3,060    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 33.84 KB  |
| 80  | Object_1532 | TRIANGLES | 1              | 1,760        | 3,104    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 38.5 KB   |
| 81  | Object_1534 | TRIANGLES | 1              | 286          | 286      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 4.29 KB   |
| 82  | Object_1536 | TRIANGLES | 1              | 9,416        | 4,774    | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 99.46 KB  |
| 83  | Object_1830 | TRIANGLES | 1              | 1,790        | 645      | u16     | NORMAL:i8_norm, POSITION:i16_norm                      | 1         | 16.55 KB  |

⁴ size estimates GPU memory required by a mesh, in isolation. If accessors are
  shared by other mesh primitives, but the meshes themselves are not reused, then
  the sum of all mesh sizes will overestimate the asset's total size. See "dedup".



 MATERIALS
 ────────────────────────────────────────────
| #   | name                              | instances | textures         | alphaMode | doubleSided |
| --- | ---                               | ---       | ---              | ---       | ---         |
| 0   | material_0                        | 1         |                  | OPAQUE    | ✓           |
| 1   | Vegetation_Blur3.001              | 1         | baseColorTexture | OPAQUE    | ✓           |
| 2   | Vegetation_Blur3.001_0            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 3   | Vegetation_Blur3.001_1            | 2         |                  | OPAQUE    | ✓           |
| 4   | Color_A02                         | 1         |                  | OPAQUE    | ✓           |
| 5   | Vegetation_Blur3.001_2            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 6   | Material_2.001                    | 2         |                  | OPAQUE    | ✓           |
| 7   | Charcoal1                         | 1         |                  | OPAQUE    | ✓           |
| 8   | Material1                         | 1         |                  | OPAQUE    | ✓           |
| 9   | Vegetation_Blur3.001_3            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 10  | Vegetation_Blur3.001_4            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 11  | Steel_Polished1                   | 1         |                  | OPAQUE    | ✓           |
| 12  | Material5                         | 1         |                  | OPAQUE    | ✓           |
| 13  | Material6                         | 1         |                  | OPAQUE    | ✓           |
| 14  | Material7                         | 1         |                  | OPAQUE    | ✓           |
| 15  | Color_L06                         | 1         |                  | OPAQUE    | ✓           |
| 16  | Color_001                         | 1         |                  | OPAQUE    | ✓           |
| 17  | CarPaint_Stochastic_TurquoiseBlue | 1         |                  | OPAQUE    | ✓           |
| 18  | Color_0081                        | 1         |                  | OPAQUE    | ✓           |
| 19  | Color_0042                        | 1         |                  | OPAQUE    | ✓           |
| 20  | Material.003                      | 2         |                  | OPAQUE    | ✓           |
| 21  | Vegetation_Blur3.001_5            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 22  | Vegetation_Blur3.001_6            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 23  | Vegetation_Blur3.001_7            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 24  | Vegetation_Blur3.001_8            | 1         | baseColorTexture | OPAQUE    | ✓           |
| 25  | Color_0022                        | 1         |                  | OPAQUE    | ✓           |
| 26  | Color_0034                        | 1         |                  | OPAQUE    | ✓           |
| 27  | Color_0033                        | 1         |                  | OPAQUE    | ✓           |
| 28  | Color_0031                        | 1         |                  | OPAQUE    | ✓           |
| 29  | Color_0023                        | 1         |                  | OPAQUE    | ✓           |
| 30  | Color_0062                        | 1         |                  | OPAQUE    | ✓           |
| 31  | Color_M08                         | 1         |                  | OPAQUE    | ✓           |
| 32  | Color_F06                         | 1         |                  | OPAQUE    | ✓           |
| 33  | Color_0051                        | 1         |                  | OPAQUE    | ✓           |
| 34  | Color_0035                        | 1         |                  | OPAQUE    | ✓           |
| 35  | Color_0024                        | 1         |                  | OPAQUE    | ✓           |
| 36  | Color_A04                         | 1         |                  | OPAQUE    | ✓           |
| 37  | Color                             | 1         |                  | OPAQUE    | ✓           |
| 38  | Color_C01                         | 1         |                  | OPAQUE    | ✓           |
| 39  | Color_K08                         | 1         |                  | OPAQUE    | ✓           |
| 40  | Vegetation_Blur3.001_10           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 41  | Vegetation_Blur3.001_11           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 42  | Vegetation_Blur3.001_12           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 43  | Vegetation_Blur3.001_13           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 44  | Vegetation_Blur3.001_14           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 45  | Vegetation_Blur3.001_15           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 46  | Vegetation_Blur3.001_16           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 47  | material                          | 1         |                  | OPAQUE    | ✓           |
| 48  | LED_SuperRed                      | 1         |                  | OPAQUE    | ✓           |
| 49  | Vegetation_Blur3.001_17           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 50  | Vegetation_Blur3.001_18           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 51  | Translucent_Glass_Blue.001        | 1         |                  | OPAQUE    | ✓           |
| 52  | Vegetation_Blur3.001_19           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 53  | Vegetation_Blur3.001_20           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 54  | Color_H11.002                     | 1         |                  | OPAQUE    | ✓           |
| 55  | Color_C02                         | 1         |                  | OPAQUE    | ✓           |
| 56  | Vegetation_Blur3.001_21           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 57  | Color_F13.002                     | 1         |                  | OPAQUE    | ✓           |
| 58  | Vegetation_Blur3.001_22           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 59  | Color_E03.002                     | 1         |                  | OPAQUE    | ✓           |
| 60  | 0059_DarkOliveGreen.002           | 1         |                  | OPAQUE    | ✓           |
| 61  | 0035_Tan.002                      | 1         |                  | OPAQUE    | ✓           |
| 62  | 0018_Brown.002                    | 1         |                  | OPAQUE    | ✓           |
| 63  | Vegetation_Blur3.001_23           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 64  | Vegetation_Blur3.001_24           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 65  | Vegetation_Blur3.001_25           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 66  | Color_A04_68                      | 1         |                  | OPAQUE    | ✓           |
| 67  | Color_A01                         | 1         |                  | OPAQUE    | ✓           |
| 68  | Color_G19                         | 1         |                  | OPAQUE    | ✓           |
| 69  | Color_F12                         | 1         |                  | OPAQUE    | ✓           |
| 70  | Vegetation_Blur3.001_26           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 71  | Vegetation_Blur3.001_27           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 72  | Vegetation_Blur3.001_28           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 73  | Vegetation_Blur3.001_29           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 74  | Material_5                        | 1         |                  | OPAQUE    | ✓           |
| 75  | Vegetation_Blur3.001_30           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 76  | Vegetation_Blur3.001_31           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 77  | Vegetation_Blur3.001_32           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 78  | Vegetation_Blur3.001_33           | 1         | baseColorTexture | OPAQUE    | ✓           |
| 79  | Material_1.004                    | 1         |                  | OPAQUE    | ✓           |
| 80  | Vegetation_Blur3.001_34           | 1         | baseColorTexture | OPAQUE    | ✓           |



 TEXTURES
 ────────────────────────────────────────────
| #   | name | uri | slots            | instances | mimeType   | compression | resolution | size      | gpuSize⁵  |
| --- | ---  | --- | ---              | ---       | ---        | ---         | ---        | ---       | ---       |
| 0   |      |     | baseColorTexture | 1         | image/webp |             | 256x1024   | 28.37 KB  | 1.4 MB    |
| 1   |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 310.28 KB | 5.59 MB   |
| 2   |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 269.34 KB | 5.59 MB   |
| 3   |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 188.05 KB | 5.59 MB   |
| 4   |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 238.06 KB | 5.59 MB   |
| 5   |      |     | baseColorTexture | 1         | image/webp |             | 16x256     | 654 Bytes | 21.88 KB  |
| 6   |      |     | baseColorTexture | 1         | image/webp |             | 512x512    | 41.04 KB  | 1.4 MB    |
| 7   |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 4.82 KB   | 349.52 KB |
| 8   |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 7.24 KB   | 349.52 KB |
| 9   |      |     | baseColorTexture | 1         | image/webp |             | 1024x512   | 22.5 KB   | 2.8 MB    |
| 10  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 1.14 KB   | 349.52 KB |
| 11  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 20.7 KB   | 349.52 KB |
| 12  |      |     | baseColorTexture | 1         | image/webp |             | 512x1024   | 8.79 KB   | 2.8 MB    |
| 13  |      |     | baseColorTexture | 1         | image/webp |             | 512x64     | 6.76 KB   | 174.78 KB |
| 14  |      |     | baseColorTexture | 1         | image/webp |             | 512x1024   | 20.9 KB   | 2.8 MB    |
| 15  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 7.49 KB   | 349.52 KB |
| 16  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 45.03 KB  | 5.59 MB   |
| 17  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 10.68 KB  | 349.52 KB |
| 18  |      |     | baseColorTexture | 1         | image/webp |             | 64x128     | 1.64 KB   | 43.69 KB  |
| 19  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 11.59 KB  | 349.52 KB |
| 20  |      |     | baseColorTexture | 1         | image/webp |             | 256x512    | 13.92 KB  | 699.05 KB |
| 21  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 31.22 KB  | 349.52 KB |
| 22  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 15.44 KB  | 349.52 KB |
| 23  |      |     | baseColorTexture | 1         | image/webp |             | 256x512    | 31.48 KB  | 699.05 KB |
| 24  |      |     | baseColorTexture | 1         | image/webp |             | 512x1024   | 9.86 KB   | 2.8 MB    |
| 25  |      |     | baseColorTexture | 1         | image/webp |             | 512x1024   | 22.97 KB  | 2.8 MB    |
| 26  |      |     | baseColorTexture | 1         | image/webp |             | 256x256    | 9.97 KB   | 349.52 KB |
| 27  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 107.27 KB | 5.59 MB   |
| 28  |      |     | baseColorTexture | 1         | image/webp |             | 128x128    | 154 Bytes | 87.38 KB  |
| 29  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 33.16 KB  | 5.59 MB   |
| 30  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 51.74 KB  | 5.59 MB   |
| 31  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 72.38 KB  | 5.59 MB   |
| 32  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 175.79 KB | 5.59 MB   |
| 33  |      |     | baseColorTexture | 1         | image/webp |             | 1024x1024  | 387.01 KB | 5.59 MB   |

⁵ gpuSize estimates minimum VRAM memory allocation. Older devices may require
  additional memory for GPU compression formats.



 ANIMATIONS
 ────────────────────────────────────────────
No animations found.

