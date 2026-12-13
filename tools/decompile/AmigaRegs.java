// AmigaDump with SAS/C register-argument library routines typed (RND, long divide, multiply)
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.*;
import ghidra.program.model.lang.Register;
import ghidra.program.model.listing.*;
import ghidra.program.model.data.*;
import ghidra.program.model.symbol.SourceType;
import java.io.*;
import java.math.BigInteger;
public class AmigaRegs extends GhidraScript {
  void sig(long addr, String name, String[] regs, String ret) throws Exception {
    Function f = getFunctionAt(toAddr(addr));
    if (f == null) f = createFunction(toAddr(addr), name);
    f.setName(name, SourceType.USER_DEFINED);
    f.setCustomVariableStorage(true);
    Parameter[] ps = new Parameter[regs.length];
    for (int i = 0; i < regs.length; i++)
      ps[i] = new ParameterImpl("p" + i, LongDataType.dataType, currentProgram.getRegister(regs[i]), currentProgram);
    ReturnParameterImpl rp = new ReturnParameterImpl(LongDataType.dataType, currentProgram.getRegister(ret), currentProgram);
    f.updateFunction(null, rp, Function.FunctionUpdateType.CUSTOM_STORAGE, true, SourceType.USER_DEFINED, ps);
  }
  public void run() throws Exception {
    String[] a = getScriptArgs();
    Register a4 = currentProgram.getRegister("A4");
    currentProgram.getProgramContext().setValue(a4, toAddr(0x100000), toAddr(Long.decode(a[0])), BigInteger.valueOf(0x200000));
    disassemble(toAddr(0x100000));
    createFunction(toAddr(0x100000), "entry");
    analyzeAll(currentProgram);
    sig(0x1259c0, "RND", new String[]{"A0","A1"}, "D0");
    sig(0x12750c, "LDIVS", new String[]{"D0","D1"}, "D0");
    sig(0x12753e, "LDIVU", new String[]{"D0","D1"}, "D0");
    sig(0x1275d0, "LMUL", new String[]{"D0","D1"}, "D0");
    DecompInterface d = new DecompInterface();
    d.openProgram(currentProgram);
    PrintWriter w = new PrintWriter(new FileWriter(a[1] + ".c"));
    int n = 0;
    for (FunctionIterator it = currentProgram.getFunctionManager().getFunctions(true); it.hasNext(); n++) {
      Function f = it.next();
      DecompileResults r = d.decompileFunction(f, 120, monitor);
      w.println("// ==== " + f.getName() + " @ " + f.getEntryPoint());
      w.println(r != null && r.getDecompiledFunction() != null ? r.getDecompiledFunction().getC() : "// decompile failed");
    }
    w.close();
    println("functions: " + n);
  }
}
