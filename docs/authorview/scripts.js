// 每一页的演讲稿，按主幻灯片现在的页码排列（第 1 页到第 16 页）。
// 每一段文字原样显示：换行就是换行，空一行就是空一行。
window.AUTHOR_SCRIPTS = {
  1: `Hi, my name is Guangda,
and today I am gonna present our work SymTRELLIS, Symmetry-Enforced Voxel Latents for 3D Generation.`,

  2: `Our work starts from TRELLIS.2, a flow generation model that reconstructs very accurate 3D meshes given the input image.

Here are some of the meshes I generate.

They look fantastic.

But I want to ask the next question,
does it actually work?`,

  3: `Here are two spinning tops, 3D printed from meshes generated from TRELLIS.2 and SymTRELLIS.

[video]

As you can see, the left one wobbles and lasts shorter than the right one.`,

  4: `And what is the subtlety here?

It's symmetry.

We also see many industrial pieces, for example, a turbo blade or gear.

It requires perfect symmetry to serve its purpose.

A slight deviation in symmetry results in failure of their functionality.

Indeed, symmetry is an inevitable pathway to functionality in many cases.`,

  5: `In this talk, I am gonna show you on how we convert these visually great generations further into symmetric and functional generations, and also at very low cost.`,

  6: `The first question to ask: can we just post-process the generated shape in the mesh space?

A naive and straightforward option would be sector replication.

We assume one of the sectors is perfect, segment it, select it and replicate it to all the folds.

This is what you get following this path.

In this example, the fold is ambiguous,
and the sectors are not very localized and difficult to segment, leading to visible discontinuity.

Thus, mesh space post-processing might not be the best idea for symmetrization.

Instead, we choose to symmetrize in the latent space, build it into the generation process.`,

  7: `We observe that if a shape is symmetric, then it remains unchanged under rotation transforms of its fold.

The same property should also hold for the latent.

We achieve this by adding all the rotated latents to the original one.

In this visualization, let's look at this three-fold spinning top again.

At each step of the flow generation process, we obtain the original latent and 120- and 240-degree rotated latents, and average them together.

And we find generated shape got more symmetric.`,

  8: `Now we know what to do,
but here comes a practical question: how we can rotate a latent?

If it is a mesh, we can just simply multiply the vertices with the rotation matrix,
but the latents are high-dimensional,
and we don't know its transformation law.

If we again naively treat these latents as scalars and don't apply any transformation laws, this means the nearest neighbor solution.

Here is what we got.`,

  9: `On the left is the source latent's decoded content,
in the middle is the target pose, where we want to rotate the latent,
and on the right we see the result from directly applying naive rotation over the active voxel but applying nothing to the latent, which is essentially nearest neighbor.

It fails in recovering the occupancy, and also messes up with the shape's normals.

To resolve this, our solution is to learn a data-driven approximate mapper, which we call Spatial-Transform Latent Mapper.`,

  10: `Here is how we do this, still this same three-fold spinning top.

We want to get the latent in the highlighted area after it is rotated 120 degrees.

On the left is the source latent,
and on the right is the one we want to obtain.

Let's first take a closer look and align the view.

The source red voxels and the target blue voxels are encoded in different coordinate systems.

For this particular blue voxel, here is its neighboring source voxel.

We design to map the neighboring source voxels' latent by a normalizing factor alpha,
and a matrix W serves as the latent rotation.

Alpha and W come from a neural network that only takes the coordinates and the rotation as input. [remind that this nn is the mapper]`,

  11: `Here are some takeaways.

First, the mapping is linear w.r.t. the latent,
so we train on the end point latent,
but it can be generalized to latents at any step of the generation process.

Second, this mapper is trained on pairs of encoded latents of different poses.

So we don't need symmetric data at all!

Third, with the mapper, we don't need to retrain the VAE or the flow.

The cost is so cheap that it actually happens on one single 5090.`,

  12: `And here is what we got from our trained mapper.

Our mapper successfully recovers the missing occupancy and the mesh normals from the previously failed nearest neighbor approach.`,

  13: `Here are some visuals.

Our SymTRELLIS can enforce symmetry of arbitrary point groups, including rotations, reflections.

Here we even try with a very difficult example, which is icosahedral symmetry group.

This type of complex symmetry relation cannot be enforced on any of the generative models before.`,

  14: `Apart from enforcing the ground truth symmetry, we also find this very interesting application of fold manipulation.

Given an input image of certain fold, we can switch the rotation relation to another fold, so that the generated shape's fold changes.

I play with this gear example.

The input image is 14-fold,
and I manage to alter the fold from 9 to 18.

Pretty cool, right?`,

  15: `To sum up, we present SymTRELLIS, a pipeline that enforces symmetric 3D asset generation native to the flow generation process.

We achieve it through a super lightweight latent mapper with minimal further cost. [change it back maybe]`,

  16: `At last, I would also like to thank colleagues Qimin, Qinchan, Mingrui, Kai for their support, and specifically my supervisor Richard.

If you have any questions or simply just want to play with the spinning tops, please do come by to our poster.`,
};
